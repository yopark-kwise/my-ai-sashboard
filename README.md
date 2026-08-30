This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started
Create a folder: mkdir src\app\api\summary
Create a file: New-Item src\app\api\summary\route.ts

First, run the development server:

```bash
python: how to get (.venv) 1. ctrl+shirt+P 2. Python: Select Interpreter 3. .venv\Scripts\python.exe
(.venv) PS ...\young-ai-dashboard> python -m uvicorn python.forecast_api:app --reload --port 8000
(.venv) deactivate 
$env:Path += ";C:\Program Files\nodejs"
node -v
npm -v 

optional when cannot open localhost: Remove-Item -Recurse -Force .next
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev

to show tree: 
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


How to create a new repo in gitHub
https://github.com/new
add repostitory name

https://github.com/yopark-kwise/my-ai-sashboard
origin  https://github.com/yopark-kwise/my-ai-sashboard.git (fetch)
origin  https://github.com/yopark-kwise/my-ai-sashboard.git (push)

Local folder: young-ai-dashboard
GitHub repository: my-ai-sashboard

command: tree src /F
young-ai-dashboard/
│
├── .env.local                  ← OpenAI API key (created)
│
├── package.json
├── next.config.ts
├── tsconfig.json
│
├── uploads/                    ← uploaded PDFs saved here
│
├── src/
│   ├── app/
│   │
│   │── page.tsx                ← Home page
│   │
│   │── lecture-studio/
│   │   └── page.tsx            ← Main Research Studio UI
│   │
│   │── api/
│   │   │
│   │   ├── upload/
│   │   │   └── route.ts        ← Save uploaded PDF
│   │   │
│   │   ├── extract/
│   │   │   └── route.ts        ← Extract text from PDF
│   │   │
│   │   └── summary/
│   │       └── route.ts        ← Call OpenAI (currently blocked by API quota)
│   │
│   └── ...
│
├── public/
│
├── node_modules/
│
└── ...


Research Studio
    │
    ├── Upload Paper
    │
    ├── Presentation Settings
    │      ├── Slides
    │      ├── Audience
    │      └── Voice
    │
    ├── Upload Test
    │
    ├── Extract Test
    │
    └── Extracted PDF Text

Browser (http://localhost:3000/lecture-studio)
    │
    ▼
/api/extract
    │
    ▼
pdf-parse
    │
    ▼
Extracted text

Get-ChildItem src/app/api,src/app/ncma-studio,src/app/components/ncmaStudio -Recurse -Include *.tsx,*.ts -ErrorAction SilentlyContinue |
  Select-String -Pattern "Generate Tour Activity" |
  ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" }

src/app/ncma-studio/[tourId]/page.tsx
→ Popup, artwork-by-artwork selection, Add to Tour Cart / Skip, optional prompt, selected-artwork