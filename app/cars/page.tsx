import Link from "next/link";
import Image from "next/image";

const carModels = [
  {
    id: 1,
    name: "Sedan",
    image: "/media/sedan-white.png",
    description:
      "Elegant and sophisticated, perfect for city driving and long journeys.",
    features: ["Premium Interior", "Advanced Safety", "Fuel Efficient"],
    price: "Starting at €45,000",
  },
  {
    id: 2,
    name: "SUV",
    image: "/media/suv-white.png",
    description:
      "Spacious and powerful, designed for adventure and family comfort.",
    features: ["All-Wheel Drive", "Spacious Cabin", "Off-Road Capable"],
    price: "Starting at €55,000",
  },
  {
    id: 3,
    name: "Jeep",
    image: "/media/jeep-white.png",
    description:
      "Rugged and reliable, built for the toughest terrains and adventures.",
    features: ["4x4 System", "Durable Build", "Adventure Ready"],
    price: "Starting at €50,000",
  },
];

export default function CarsOverview() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-slate-900">
                PSE <span className="text-blue-600">Cars</span>
              </Link>
            </div>
            <div className="hidden md:flex space-x-8">
              <Link
                href="/"
                className="text-slate-600 hover:text-blue-600 transition-colors"
              >
                Home
              </Link>
              <Link
                href="/cars"
                className="text-slate-900 font-semibold hover:text-blue-600 transition-colors"
              >
                Cars Overview
              </Link>
              <Link
                href="/configurator"
                className="text-slate-600 hover:text-blue-600 transition-colors"
              >
                Configurator
              </Link>
            </div>
            <div className="md:hidden">
              <button className="text-slate-900">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Our Car Collection
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Discover our premium range of vehicles, each crafted with precision
            and designed for excellence.
          </p>
        </div>
      </section>

      {/* Cars Grid */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {carModels.map((car) => (
              <div
                key={car.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-slate-200 group"
              >
                {/* Image Container with white background blend */}
                <div className="mt-6 w-fullrelative h-80 bg-white rounded-t-2xl flex items-center justify-center overflow-hidden">
                  <Image
                    src={car.image}
                    alt={car.name}
                    width={800}
                    height={600}
                    className="object-contain h-full w-auto rounded-lg transform  transition-transform duration-500"
                    priority={car.id === 1}
                  />
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">
                    {car.name}
                  </h3>
                  <p className="text-slate-600 mb-4 leading-relaxed">
                    {car.description}
                  </p>

                  {/* Features */}
                  <div className="mb-6">
                    <ul className="space-y-2">
                      {car.features.map((feature, index) => (
                        <li
                          key={index}
                          className="flex items-center text-slate-700"
                        >
                          <svg
                            className="w-5 h-5 text-blue-600 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Price and CTA */}
                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-lg font-semibold text-slate-900 mb-4">
                      {car.price}
                    </p>
                    <Link
                      href={`/configurator?model=${car.name.toLowerCase()}`}
                      className="block w-full text-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Configure Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Info Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Premium Quality
              </h3>
              <p className="text-slate-600">
                Every vehicle is built with the highest standards of quality and
                craftsmanship.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Best Value
              </h3>
              <p className="text-slate-600">
                Competitive pricing with exceptional features and performance.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Expert Support
              </h3>
              <p className="text-slate-600">
                Dedicated customer service team ready to assist you at every
                step.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">
                PSE <span className="text-blue-600">Cars</span>
              </h3>
              <p className="text-slate-600">
                Premium automobiles crafted with precision and passion.
              </p>
            </div>
            <div>
              <h4 className="text-slate-900 font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cars"
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    Cars Overview
                  </Link>
                </li>
                <li>
                  <Link
                    href="/configurator"
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    Configurator
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-slate-900 font-semibold mb-4">Contact</h4>
              <p className="text-slate-600">Email: info@psecars.com</p>
              <p className="text-slate-600">Phone: +49 (0) 123 456 789</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-200 text-center text-slate-600">
            <p>&copy; 2024 PSE Cars. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
