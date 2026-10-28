# Personal Portfolio

A responsive personal portfolio built with React and TypeScript, with an Express API for the contact form. The interface includes manga/comic themes, translated content, project filtering, and a contact form backed by SMTP email delivery.

## Features

- Portfolio sections for home, about, skills, projects, and contact
- Manga and comic theme toggle
- English interface with on-demand Japanese translation using Google Cloud Translation and i18next
- Japanese translations cached in the visitor's browser after the first successful translation
- Filterable project cards
- Express contact API with Helmet, CORS, JSON size limits, and rate limiting
- SMTP email delivery through Nodemailer

## Architecture

```mermaid
flowchart LR
    Visitor[Visitor's browser]
    subgraph Client["React client · client/"]
        UI[Portfolio UI]
        Form[Contact form]
        Content[Profile, skills, and project data]
    end
    subgraph Server["Express server · server/"]
        API[REST API]
        Contact[Contact controller]
        Translation[Translation controller]
        Mailer[Nodemailer mailer]
    end
    Google[Google Cloud Translation]
    SMTP[SMTP provider]
    Inbox[Portfolio inbox]

    Visitor --> UI
    UI --> Content
    UI --> Form
    Form -->|POST /api/contact| API
    API --> Contact
    UI -->|POST /api/translate| API
    API --> Translation --> Google
    Contact --> Mailer
    Mailer --> SMTP --> Inbox
```

### Contact message flow

```mermaid
sequenceDiagram
    actor Visitor
    participant Form as React contact form
    participant API as Express API
    participant Mail as Nodemailer
    participant SMTP as SMTP provider

    Visitor->>Form: Submit name, email, subject, and message
    Form->>API: POST /api/contact
    API->>API: Check required fields
    alt Required fields are missing
        API-->>Form: 400 Bad Request
    else Required fields are present
        API->>Mail: Send contact message
        alt SMTP is configured
            Mail->>SMTP: Deliver email
            SMTP-->>Mail: Delivery result
        else SMTP is not configured
            Mail->>Mail: Log that delivery was skipped
        end
        API-->>Form: 202 Message received
    end
```

## Project structure

```text
.
├── client/
│   └── src/
│       ├── components/
│       │   ├── layout/       # Navbar and footer
│       │   ├── sections/     # Home, about, skills, projects, contact
│       │   └── ui/           # Reusable cards, sections, and contact form
│       ├── data/             # Profile, skills, and project content
│       └── App.tsx
└── server/
    └── src/
        ├── config/           # Environment configuration
        ├── controllers/      # Request handlers
        ├── middleware/       # Error handling
        ├── routes/           # Health, contact, and translation API routes
        ├── utils/            # Email delivery
        ├── app.js
        └── server.js
```

## Getting started

Install dependencies in both applications:

```bash
cd client
npm install

cd ../server
npm install
```

Configure the server by copying `server/.env.example` to `server/.env`, setting the SMTP values, and adding a Google Cloud Translation API key:

```dotenv
PORT=5000
CLIENT_URL=http://localhost:3000
GOOGLE_TRANSLATE_API_KEY=your_google_cloud_translation_api_key
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=your_email@example.com
MAIL_PASS=your_password
CONTACT_TO=your_email@example.com
```

Enable the Cloud Translation API for your Google Cloud project, enable billing as required by Google, and restrict the API key to Cloud Translation. Keep the key only in the server's environment; never put it in a `REACT_APP_*` variable or browser code. The translation endpoint accepts only English-to-Japanese text batches and is rate limited.

On the first language switch, the client sends the app's interface, project, and skills text to the Express API for translation. The returned catalog is cached in local storage and reused on later visits. When editing English text in `client/src/i18n.ts`, `client/src/data/projects.ts`, or `client/src/data/skills.ts`, increment `CACHE_KEY` in `client/src/i18n.ts` so users fetch an updated Japanese catalog.

The client defaults to `http://localhost:5000` for API requests. To use a different API origin, create `client/.env` and set:

```dotenv
REACT_APP_API_URL=http://localhost:5000
```

Start the server and client in separate terminals:

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm start
```

The client runs at `http://localhost:3000`; the API runs at `http://localhost:5000`. The health endpoint is `GET /api/health`.

> Without all SMTP settings (`MAIL_HOST`, `MAIL_USER`, `MAIL_PASS`, and `CONTACT_TO`), the API logs that email delivery was skipped. Configure these values to receive contact submissions.
> This repository currently uses Create React App (`react-scripts`), not Vite; its client API URL therefore uses the `REACT_APP_API_URL` prefix.

## Tests

Run the client test suite in watchless mode:

```bash
cd client
npm test -- --watchAll=false
```

The server package currently has no configured automated tests.
