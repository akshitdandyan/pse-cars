import express from "express";
import cors from "cors";
import mqtt from "mqtt";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());

// MQTT Configuration - using public test broker
const MQTT_BROKER = "mqtt://test.mosquitto.org:1883";
const CAR_PATH_TOPIC = "psecars/car/path";
const CAR_POSITION_TOPIC = "psecars/car/position";
const CAR_CONTROL_TOPIC = "psecars/car/control";

// Connect to MQTT broker
const mqttClient = mqtt.connect(MQTT_BROKER, {
  clientId: `psecars-backend-${Math.random().toString(16).substr(2, 8)}`,
  reconnectPeriod: 1000,
});

// Car control state
let isCarRunning = false;
let pathGenerationInterval = null;
let currentPositionInterval = null;

mqttClient.on("connect", () => {
  console.log("✅ Connected to MQTT broker");
  // Subscribe to control topic
  mqttClient.subscribe(CAR_CONTROL_TOPIC, { qos: 1 }, (err) => {
    if (err) {
      console.error("❌ Error subscribing to control topic:", err);
    } else {
      console.log(`📡 Subscribed to ${CAR_CONTROL_TOPIC}`);
    }
  });
  // Don't auto-start - wait for start command
  console.log("⏸️ Car is stopped. Send start command to begin.");
});

mqttClient.on("error", (error) => {
  console.error("❌ MQTT error:", error);
});

mqttClient.on("offline", () => {
  console.log("⚠️ MQTT client offline");
});

// Handle control commands
mqttClient.on("message", (topic, message) => {
  if (topic === CAR_CONTROL_TOPIC) {
    try {
      const data = JSON.parse(message.toString());
      if (data.type === "command") {
        if (data.action === "start") {
          if (!isCarRunning) {
            console.log("▶️ Starting car...");
            isCarRunning = true;
            // Publish status update
            mqttClient.publish(
              CAR_CONTROL_TOPIC,
              JSON.stringify({ type: "status", running: true }),
              { qos: 1 }
            );
            startCarPathGeneration();
          }
        } else if (data.action === "stop") {
          if (isCarRunning) {
            console.log("⏹️ Stopping car...");
            isCarRunning = false;
            // Clear intervals
            if (pathGenerationInterval) {
              clearInterval(pathGenerationInterval);
              pathGenerationInterval = null;
            }
            if (currentPositionInterval) {
              clearInterval(currentPositionInterval);
              currentPositionInterval = null;
            }
            // Publish status update
            mqttClient.publish(
              CAR_CONTROL_TOPIC,
              JSON.stringify({ type: "status", running: false }),
              { qos: 1 }
            );
            console.log("✅ Car stopped. Queue cleared.");
          }
        }
      }
    } catch (error) {
      console.error("❌ Error parsing control message:", error);
    }
  }
});

// Get random coordinates within Stuttgart city area (for testing purposes)
function getRandomStuttgartCoordinate() {
  // Generate random coordinates within ~10km radius of Stuttgart center
  const stuttgartCenter = { lng: 9.1818, lat: 48.7758 };
  const radius = 0.09; // ~10km in degrees (rough approximation)
  const angle = Math.random() * 2 * Math.PI;
  const distance = Math.random() * radius;

  const lat = parseFloat(
    (stuttgartCenter.lat + distance * Math.cos(angle)).toFixed(6)
  );
  const lng = parseFloat(
    (stuttgartCenter.lng + distance * Math.sin(angle)).toFixed(6)
  );

  return [lng, lat];
}

// Get a destination point near the start (within reasonable driving distance)
function getNearbyDestination(startLng, startLat) {
  // Generate a point within ~50km radius
  const radius = 0.45; // ~50km in degrees (rough approximation)
  const angle = Math.random() * 2 * Math.PI;
  const distance = Math.random() * radius;

  const lat = parseFloat((startLat + distance * Math.cos(angle)).toFixed(6));
  const lng = parseFloat((startLng + distance * Math.sin(angle)).toFixed(6));

  // Clamp to valid ranges
  return [Math.max(-180, Math.min(180, lng)), Math.max(-85, Math.min(85, lat))];
}

// Densify a route by adding intermediate points between existing route points
// This ensures smooth movement along the actual road path
function densifyRoute(routeCoordinates, minPointsPerSegment = 5) {
  if (!routeCoordinates || routeCoordinates.length < 2) {
    return routeCoordinates;
  }

  const densified = [routeCoordinates[0]];

  for (let i = 0; i < routeCoordinates.length - 1; i++) {
    const current = routeCoordinates[i];
    const next = routeCoordinates[i + 1];
    const [currentLng, currentLat] = current;
    const [nextLng, nextLat] = next;

    // Calculate distance between points
    const deltaLng = nextLng - currentLng;
    const deltaLat = nextLat - currentLat;
    const distance = Math.sqrt(deltaLng * deltaLng + deltaLat * deltaLat);

    // If points are far apart, add intermediate points
    if (distance > 0.001) {
      // ~100 meters
      const numIntermediate = Math.max(
        minPointsPerSegment,
        Math.floor(distance * 1000)
      );

      for (let j = 1; j < numIntermediate; j++) {
        const t = j / numIntermediate;
        const lng = parseFloat((currentLng + deltaLng * t).toFixed(6));
        const lat = parseFloat((currentLat + deltaLat * t).toFixed(6));
        densified.push([lng, lat]);
      }
    }

    densified.push(next);
  }

  return densified;
}

// Generate intermediate points between start and end for smooth movement
// Note: This creates straight-line paths, not following roads. Should only be used as fallback.
function generateIntermediatePoints(start, end, numPoints = 100) {
  const points = [start];
  const [startLng, startLat] = start;
  const [endLng, endLat] = end;

  // Calculate total distance
  const deltaLng = endLng - startLng;
  const deltaLat = endLat - startLat;

  // Generate intermediate points with more density for smoother movement
  for (let i = 1; i < numPoints; i++) {
    const t = i / numPoints;
    // Use easing for more natural movement (ease in out)
    const easedT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const lng = parseFloat((startLng + deltaLng * easedT).toFixed(6));
    const lat = parseFloat((startLat + deltaLat * easedT).toFixed(6));

    points.push([lng, lat]);
  }

  points.push(end);
  return points;
}

// Fetch route from Mapbox Directions API with full detailed geometry
async function getRoute(start, end, mapboxToken) {
  try {
    // Use overview=full to get all points along the route, not just waypoints
    // This ensures the car follows actual roads with realistic movement
    const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${start[0]},${start[1]};${end[0]},${end[1]}?geometries=geojson&overview=full&steps=true&access_token=${mapboxToken}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.routes && data.routes[0]) {
      const coordinates = data.routes[0].geometry.coordinates;
      console.log(
        `✅ Got route with ${coordinates.length} detailed points from Mapbox`
      );
      return coordinates;
    }

    if (data.code && data.message) {
      console.error(`❌ Mapbox API error: ${data.code} - ${data.message}`);
    }

    return null;
  } catch (error) {
    console.error("❌ Error fetching route:", error);
    return null;
  }
}

// Send path data via MQTT
function sendPathData(pathCoordinates) {
  if (!pathCoordinates || pathCoordinates.length === 0) {
    console.error("❌ Cannot send empty path");
    return;
  }

  if (!mqttClient.connected) {
    console.error("❌ MQTT client not connected, cannot send path");
    return;
  }

  if (!isCarRunning) {
    console.log("⏸️ Car is stopped, not sending path data");
    return;
  }

  console.log(
    `📤 Publishing path with ${pathCoordinates.length} points to ${CAR_PATH_TOPIC}`
  );

  // Send full path
  mqttClient.publish(
    CAR_PATH_TOPIC,
    JSON.stringify({
      type: "path",
      coordinates: pathCoordinates,
      timestamp: Date.now(),
    }),
    { qos: 1 },
    (error) => {
      if (error) {
        console.error("❌ Error publishing path:", error);
      } else {
        console.log(`✅ Path published successfully to ${CAR_PATH_TOPIC}`);
      }
    }
  );

  // Clear any existing position interval
  if (currentPositionInterval) {
    clearInterval(currentPositionInterval);
    currentPositionInterval = null;
  }

  // Send individual positions at intervals for smooth movement
  let index = 0;
  currentPositionInterval = setInterval(() => {
    // Check if car is still running
    if (!isCarRunning) {
      console.log("⏹️ Car stopped, clearing position queue");
      clearInterval(currentPositionInterval);
      currentPositionInterval = null;
      return;
    }

    if (index >= pathCoordinates.length) {
      clearInterval(currentPositionInterval);
      currentPositionInterval = null;
      console.log(
        `✅ Finished sending all ${pathCoordinates.length} positions`
      );
      return;
    }

    if (!mqttClient.connected) {
      console.error("❌ MQTT client disconnected, stopping position updates");
      clearInterval(currentPositionInterval);
      currentPositionInterval = null;
      return;
    }

    const position = pathCoordinates[index];
    mqttClient.publish(
      CAR_POSITION_TOPIC,
      JSON.stringify({
        type: "position",
        lng: position[0],
        lat: position[1],
        index: index,
        total: pathCoordinates.length,
        timestamp: Date.now(),
      }),
      { qos: 1 },
      (error) => {
        if (error) {
          console.error(`❌ Error publishing position ${index}:`, error);
        } else if (index % 10 === 0) {
          console.log(
            `📤 Published position ${index}/${pathCoordinates.length}`
          );
        }
      }
    );

    index++;
  }, 500); // Send position every 500ms for smooth, slow movement
}

// Generate and send car path
async function generateAndSendPath() {
  const mapboxToken = process.env.MAPBOX_ACCESS_TOKEN;

  // Always start from Stuttgart area
  const start = getRandomStuttgartCoordinate();
  const end = getNearbyDestination(start[0], start[1]);

  if (!mapboxToken) {
    console.error(
      "⚠️ MAPBOX_ACCESS_TOKEN not set. Please set it in your environment."
    );
    // Fallback: generate path with intermediate points for smooth movement
    console.log(
      `📍 Generating interpolated path in Stuttgart from [${start[0]}, ${start[1]}] to [${end[0]}, ${end[1]}]`
    );
    const simplePath = generateIntermediatePoints(start, end, 50);
    console.log(
      `✅ Generated interpolated path with ${simplePath.length} points`
    );
    sendPathData(simplePath);
    return;
  }

  console.log(
    `📍 Generating route from [${start[0]}, ${start[1]}] to [${end[0]}, ${end[1]}]`
  );

  const pathCoordinates = await getRoute(start, end, mapboxToken);

  if (pathCoordinates && pathCoordinates.length > 0) {
    // Densify the route to ensure smooth movement along roads
    // This adds intermediate points between route segments for realistic car movement
    const densifiedRoute = densifyRoute(pathCoordinates, 3);
    console.log(
      `✅ Route generated: ${pathCoordinates.length} original points → ${densifiedRoute.length} densified points`
    );
    sendPathData(densifiedRoute);
  } else {
    console.log("⚠️ Could not generate route, using interpolated path");
    const simplePath = generateIntermediatePoints(start, end, 100);
    console.log(
      `✅ Generated interpolated path with ${simplePath.length} points`
    );
    sendPathData(simplePath);
  }
}

// Start generating car paths
function startCarPathGeneration() {
  if (!isCarRunning) {
    console.log("⏸️ Car is stopped, not generating paths");
    return;
  }

  // Generate first path immediately
  generateAndSendPath();

  // Clear any existing interval
  if (pathGenerationInterval) {
    clearInterval(pathGenerationInterval);
  }

  // Generate new path every 60 seconds (after current path completes)
  pathGenerationInterval = setInterval(() => {
    if (isCarRunning) {
      generateAndSendPath();
    } else {
      clearInterval(pathGenerationInterval);
      pathGenerationInterval = null;
    }
  }, 60000);
}

app.get("/", (req, res) => {
  res.json({
    message: "PSE Cars Backend - MQTT Car Path Generator",
    status: mqttClient.connected ? "connected" : "disconnected",
    topics: {
      path: CAR_PATH_TOPIC,
      position: CAR_POSITION_TOPIC,
    },
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    mqtt: mqttClient.connected ? "connected" : "disconnected",
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📡 Waiting for MQTT connection...`);
});
