# Play Arena
Play Arena is a sophisticated, real-time internal web application designed for organizing and managing competitive events. It provides a comprehensive suite of tools for event administrators, including event creation and management, participant registration, and live score entry. The application features a dual-interface design: a secure, feature-rich admin dashboard for organizers and a visually stunning, public-facing live leaderboard for participants and spectators.
Built on Cloudflare's serverless platform, it ensures high performance, reliability, and real-time data synchronization using Durable Objects for state management. The user interface is crafted with a minimalist aesthetic, leveraging modern design principles, Tailwind CSS, and the shadcn/ui component library to deliver an intuitive, responsive, and visually breathtaking user experience.
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tgiquel-creator/Play-Arena)
## Key Features
-   **Event Management**: Full CRUD functionality for creating, editing, and deleting events (name, date, description, rules).
-   **Admin Dashboard**: A comprehensive dashboard for managing events, participants, and scores.
-   **Participant & Team Registration**: Simple forms for participant sign-ups and team management.
-   **Live Scoring**: An interface for organizers to enter scores, with automatic calculation of rankings.
-   **Real-time Leaderboards**: Publicly accessible leaderboards for individual and team rankings that update in near real-time.
-   **Modern UI/UX**: A simple, responsive, and visually stunning interface built with Tailwind CSS and shadcn/ui.
-   **Dual Interface**: Secure admin view for organizers and a public, read-only view for spectators.
## Technology Stack
-   **Frontend**: React, Vite, React Router, TypeScript
-   **Backend**: Cloudflare Workers, Hono
-   **State Management**: Zustand (Client), Cloudflare Durable Objects (Server)
-   **Styling**: Tailwind CSS, shadcn/ui, Framer Motion
-   **Forms & Validation**: React Hook Form, Zod
-   **Deployment**: Cloudflare Pages
## Getting Started
Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.
### Prerequisites
-   [Bun](https://bun.sh/) installed on your machine.
-   A [Cloudflare account](https://dash.cloudflare.com/sign-up).
-   Wrangler CLI installed and authenticated: `bun install -g wrangler` then `wrangler login`.
### Installation
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/play_arena.git
    cd play_arena
    ```
2.  **Install dependencies:**
    ```bash
    bun install
    ```
## Development
To start the local development server, which includes both the Vite frontend and the Cloudflare Worker backend, run the following command:
```bash
bun dev
```
This will:
-   Start the Vite development server for the React frontend, typically on `http://localhost:3000`.
-   Start the Wrangler development server for the Hono backend.
-   Vite is configured to proxy all API requests (`/api/*`) to the local Wrangler server, enabling seamless full-stack development.
## Project Structure
The project is organized into three main directories:
-   `src/`: Contains the entire React frontend application, including pages, components, hooks, and stores.
-   `worker/`: Contains the Cloudflare Worker backend code, built with Hono. This is where API routes and Durable Object logic reside.
-   `shared/`: Contains TypeScript types and interfaces that are shared between the frontend and backend to ensure type safety.
## Deployment
This project is designed for one-click deployment to the Cloudflare ecosystem.
1.  **Build the project:**
    First, build the frontend application and the worker.
    ```bash
    bun run build
    ```
2.  **Deploy to Cloudflare:**
    Run the deploy command using Wrangler. This will deploy your application to Cloudflare Pages and your worker functions.
    ```bash
    bun run deploy
    ```
    Wrangler will guide you through the deployment process and provide you with the public URL for your application.
Alternatively, you can deploy directly from your GitHub repository.
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tgiquel-creator/Play-Arena)