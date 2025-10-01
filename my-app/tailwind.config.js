/** @type {import('tailwindcss').Config} */ 
module.exports = { 
  presets: [require("nativewind/preset")],   // 👈 add this line 
  content: [ 
    "./App.{js,jsx,ts,tsx}", 
    "./app/**/*.{js,jsx,ts,tsx}", 
    "./components/**/*.{js,jsx,ts,tsx}", 
    "./screems/**/*.{js,jsx,ts,tsx}", 
  ], 
   theme: { 
    extend: { 
      colors: { 
        primary: { 
          light: "#60a5fa", // blue-400 
          DEFAULT: "#2563eb", // blue-600 
          dark: "#1e3a8a", // blue-900 
        }, 
        secondary: { 
          light: "#93c5fd", // blue-300 
          DEFAULT: "#3b82f6", // blue-500 
          dark: "#1d4ed8", // blue-700 
        }, 
        accent: { 
          DEFAULT: "#38bdf8", // sky-400 
          dark: "#0ea5e9", // sky-500 
        }, 
        background: { 
          light: "#f8fafc", // slate-50 
          DEFAULT: "#f1f5f9", // slate-100 
          dark: "#e2e8f0", // slate-200 
        }, 
      }, 
      fontFamily: { 
        heading: ["System", "sans-serif"], 
        body: ["System", "sans-serif"], 
      }, 
    }, 
  }, 
  plugins: [], 
};

