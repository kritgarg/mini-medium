# MiniMedium - Brutalist Blog Platform

MiniMedium is a full-stack blogging platform that utilizes a striking, brutalist "Editorial Glasshouse" aesthetic. It supports user authentication, role-based access control (Viewer, Author, Admin), AI-generated post summaries using Google Gemini, and a complete commenting system.

## Tech Stack Used
- **Frontend Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS v4 (Custom Brutalist Design System)
- **Backend & Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Email & Password)
- **AI Integration**: Google GenAI SDK (Gemini API for automatic post summaries)
- **Typography**: Space Mono (UI/Functional), Newsreader (Editorial Reading)

## Prerequisites
- Node.js (v18+)
- A Supabase project
- A Google Gemini API key

## Project Setup Instructions

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd mini-medium
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env.local` file at the root of the project and add the following keys. You can find your Supabase keys in your project dashboard under Settings > API.
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Database Schema Setup (Supabase)**:
   Ensure your Supabase PostgreSQL database has the following tables:
   - `users`: id (uuid), name (text), email (text), role (text: viewer, author, admin)
   - `posts`: id (uuid), title (text), body (text), image_url (text), author_id (uuid, references users), summary (text)
   - `comments`: id (uuid), post_id (uuid, references posts), user_id (uuid, references users), comment_text (text)

   *Note: Ensure Row Level Security (RLS) is enabled and appropriately configured so that users can view posts, authors can edit their own posts, and admins can edit all posts.*

## How to Run the Project Locally

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Access the Application**:
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

3. **Building for Production**:
   ```bash
   npm run build
   npm start
   ```
