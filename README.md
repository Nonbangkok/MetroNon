# ⌛ MetroNon — Pro Precision Metronome

<p align="center">
  <img src="assets/metronon_logo.png" width="350" alt="MetroNon Logo">
</p>

MetroNon is a high-performance metronome application built for professional musicians. Developed with Next.js, it prioritizes sample-accurate timing and a stunning, responsive UI that works seamlessly across all devices.

## 🚀 Features

- **Precision Audio Engine**: Utilizes the Web Audio API and custom Web Workers to deliver sample-accurate timing, free from main-thread JavaScript jitter.
- **Concentric Groove Game (Interactive Play)**: An engaging, real-time rhythm game designed to hone your internal timing clock.
  - *Sub-millisecond Precision Grid*: Timing detection directly queries the Web Audio hardware clock queue, remaining 100% immune to main-thread latency or React render lag.
  - *Rhythm Game Accuracy & Feedback*: Provides real-time ratings (PERFECT, GOOD, OKAY, LATE, EARLY, MISS) along with exact offset measurements in milliseconds.
- **Advanced Sequence Editor & Song Profiles**: Create complex practice routines with automated BPM and Time Signature changes.
  - *Context-Preserving Loading*: Song profiles can be loaded instantly with confirmation dialogs and Toast feedback, keeping you in your active workspace without redirection.
  - *Intelligent Activation*: Auto-detects created sections to enable or disable Sequence Mode dynamically.
- **Gradual BPM Transitions**: Smooth speed ramping using exponential curves, perfect for technical practice.
- **Zero-Scroll Responsive Design**: A viewport-centric layout scaling dynamically (using `clamp`, `vmin`, and dynamic grid heights) for a perfect mobile, tablet, and desktop experience.
- **Smart Visualizer & Haptics**: Sync-accurate visual indicators and haptic feedback support for supported mobile devices.
- **Background Persistence**: Implements a "silent-kick" mechanism to maintain audio playback on iOS even when the screen is locked or the app is in the background.

## 🛠 Tech Stack

- **Framework**: Next.js 14 / 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS & CSS Modules
- **Audio Logic**: Web Audio API + Web Workers
- **State Management**: Zustand
- **Icons**: Lucide Icons

## 🏁 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 💡 Key Learnings

- Implementing a **Look-ahead Scheduler** pattern to overcome JavaScript main-thread delays in real-time audio.
- Designing complex responsive layouts using dynamic scaling techniques (`clamp`, `vmin`, `dvh`).
- Managing Audio Sessions and Wake Locks for persistent mobile background performance.

## 📄 License

This project is open-source and available under the MIT License.
