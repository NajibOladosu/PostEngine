<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🚀 GrowthEngine AI

**GrowthEngine AI** is an autonomous marketing partner designed specifically for SaaS founders and marketers. It leverages the power of Google Gemini 3.0 Pro to transform your product's UI into high-converting social media content and premium visual assets.

---

## ✨ Key Features

- **🔍 UI Screenshot Analysis**: Upload screenshots of your SaaS, and GrowthEngine will extract "Product Truths", pain points, and core benefits shown in your UI.
- **🛡️ Brand Hub**: Automatically detect and manage your brand identity, target audience, and tone of voice.
- **🎯 Strategy Center**: Generate tailored marketing campaigns and content angles across various platforms (Twitter, LinkedIn, etc.).
- **📅 Content Calendar**: Visualize and schedule your AI-generated posts in a dynamic, organized calendar view.
- **🎨 Multi-modal Asset Generation**: Create premium visual assets using **Gemini 3 Pro Preview**. The AI "sees" your logo and UI screenshots to generate brand-aligned visuals that demonstrate value specific to each post.
- **⚡ Performance Optimized**: Implements lazy-loading for heavy brand assets (Base64 screenshots) to ensure a lighting-fast initial load and smooth dashboard experience.

## 🛠️ Tech Stack

- **Frontend**: [React](https://react.dev/) (v19) with [Vite](https://vitejs.dev/)
- **Backend & Auth**: [Supabase](https://supabase.com/)
- **AI Engine**: [Google Gemini 3.0 Pro & 2.0 Flash](https://deepmind.google/technologies/gemini/)
- **Styling**: Vanilla CSS (Modern CSS features) & [Lucide React](https://lucide.dev/) for icons
- **Data Viz**: [Recharts](https://recharts.org/) for dashboard analytics
- **Routing**: [React Router](https://reactrouter.com/)

## 📁 Project Structure

```text
PostEngine/
├── components/      # React components (Dashboard, Strategy, Calendar, etc.)
├── services/        # Logic layers (Gemini API, Supabase Service)
├── types.ts         # Global TypeScript definitions
├── App.tsx          # Main application logic and state management
├── index.tsx        # Application entry point
└── vite.config.ts   # Vite configuration
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (Latest LTS recommended)
- A [Google AI Studio API Key](https://aistudio.google.com/app/apikey)
- A [Supabase Project](https://supabase.com/) (URL and Anon Key)

### Local Development

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd PostEngine
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env.local` file in the root directory:
    ```env
    VITE_GEMINI_API_KEY=your_gemini_api_key_here
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Run the app**:
    ```bash
    npm run dev
    ```

## 📄 License

This project is currently in development.
