<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🚀 GrowthEngine AI

**GrowthEngine AI** is an autonomous marketing partner designed specifically for SaaS founders and marketers. It leverages the power of Google Gemini AI to transform your product's UI into high-converting social media content and growth strategies.

---

## ✨ Key Features

- **🔍 UI Screenshot Analysis**: Upload screenshots of your SaaS, and GrowthEngine will extract "Product Truths", pain points, and core benefits shown in your UI.
- **🛡️ Brand Hub**: Automatically detect and manage your brand identity, target audience, and tone of voice.
- **🎯 Strategy Center**: Generate tailored marketing campaigns and content angles across various platforms (Twitter, LinkedIn, etc.).
- **📅 Content Calendar**: Visualize and schedule your AI-generated posts in a dynamic, organized calendar view.
- **🎨 Asset Generation**: (Planned) Create visual assets that align with your marketing copy.

## 🛠️ Tech Stack

- **Frontend**: [React](https://react.dev/) (v19) with [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **AI Engine**: [Google Gemini AI](https://deepmind.google/technologies/gemini/) (via `@google/genai`)
- **Styling**: Vanilla CSS (Modern CSS features) & [Lucide React](https://lucide.dev/) for icons
- **Data Viz**: [Recharts](https://recharts.org/) for dashboard analytics
- **Routing**: [React Router](https://reactrouter.com/) (HashRouter for compatibility)

## 📁 Project Structure

```text
PostEngine/
├── components/      # React components (Dashboard, Strategy, Calendar, etc.)
├── services/        # Logic layers (Gemini API integration, Mock Store)
├── types.ts         # Global TypeScript definitions
├── App.tsx          # Main application layout and routing
├── index.tsx        # Application entry point
└── vite.config.ts   # Vite configuration
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (Latest LTS recommended)
- A [Google AI Studio API Key](https://aistudio.google.com/app/apikey)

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
    Create a `.env.local` file in the root directory (or update the existing one):
    ```env
    VITE_GEMINI_API_KEY=your_gemini_api_key_here
    ```
    > [!NOTE]
    > The application specifically looks for `VITE_GEMINI_API_KEY` to expose it to the client-side code via Vite.

4.  **Run the app**:
    ```bash
    npm run dev
    ```

## 📄 License

This project is currently in development.
