
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen p-5">
      <div className="bg-white rounded-xl max-w-lg mx-auto p-5 shadow-lg text-center">
        <div className="w-full rounded-xl p-4">
            <svg
              width="100%"
              height="200"
              viewBox="0 0 500 200"
              xmlns="http://www.w3.org/2000/svg"
              className="rounded-xl"
            >
              <defs>
                <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: '#2e3cdb' }} />
                  <stop offset="100%" style={{ stopColor: '#8233c5' }} />
                </linearGradient>
              </defs>
              <rect width="500" height="200" fill="transparent" />
              <text
                x="50%"
                y="50%"
                dominantBaseline="middle"
                textAnchor="middle"
                fontFamily="Inter, sans-serif"
                fontSize="64"
                fontWeight="bold"
                fill="url(#logo-gradient)"
              >
                LINGUA
                <tspan x="50%" dy="1.2em" fontSize="54">
                  WORLD
                </tspan>
              </text>
            </svg>
        </div>
        <h1 className="text-2xl font-bold mt-4 mb-1">LINGUA WORLD</h1>
        <p className="text-gray-600 mb-4">
          Multilingual support for all students
        </p>

        <div className="flex justify-center gap-4">
          <Button asChild className="bg-[#2196F3] hover:bg-[#1e88e5] text-white py-3 px-5 text-base">
            <Link href="/chat">Start Chat</Link>
          </Button>
        </div>

        <div className="text-left mt-4">
          <h3 className="text-lg font-bold">⭐ Features</h3>
          <ul className="list-none mt-2 space-y-1">
            <li>✔ Real-time translation in 10+ languages</li>
            <li>✔ Voice-to-text and text-to-voice support</li>
            <li>✔ Easy accessibility customization</li>
            <li>✔ User-friendly interface for students</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
