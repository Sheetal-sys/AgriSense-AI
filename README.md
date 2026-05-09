# AgriSense AI

**Tagline:** Multi-Agent Farm Intelligence Platform

AgriSense AI is a premium agriculture intelligence SaaS-style application for farmers, agriculture officers, researchers, and administrators. It combines processed crop, weather, market, risk, suitability, and saved ML model assets into a routed React application backed by FastAPI.

## Tech Stack

- Frontend: React, TypeScript, Tailwind CSS, React Router, shadcn-style UI components, lucide-react, Framer Motion, Recharts
- Backend: FastAPI, Pandas, joblib, scikit-learn
- Data/Models: Local CSV and PKL files under `data/processed` and `models`

## Install Dependencies

```bash
cd frontend
npm install
```

```bash
cd ..
pip install -r requirements.txt
```

## Run Backend

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL: `http://127.0.0.1:8000`

## Run Frontend

```bash
cd frontend
npm run dev -- --host 127.0.0.1
```

Frontend URL: `http://127.0.0.1:5173`

## API Endpoints

- `GET /health`
- `GET /datasets/summary`
- `GET /dashboard/summary`
- `GET /productivity/summary`
- `GET /climate/summary`
- `GET /market/summary`
- `GET /risk/summary`
- `GET /suitability/summary`
- `GET /models/summary`
- `POST /predict/crop`
- `POST /predict/yield`
- `POST /agents/run-strategy`

## Folder Structure

```text
agri-ai-system/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
├── backend/
│   ├── agents/
│   ├── api/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   ├── utils/
│   └── main.py
├── data/
│   ├── processed/
│   └── raw/
├── models/
├── notebooks/
└── src/
```

## Real vs Placeholder

Real now:

- FastAPI endpoints load the processed CSV files with project-relative paths.
- Dashboard, productivity, climate, market, risk, suitability, and data-health screens consume real backend summaries when the backend is running.
- Crop recommendation and yield prediction load the saved `models/*.pkl` artifacts.
- Multi-agent strategy calls the orchestrator and combines Weather, Market, Risk, Crop, and Report Agent outputs.
- Authentication is simulated with browser storage and role selection.

Future placeholders:

- Disease detection image model
- Farmer chatbot/RAG module
- Soil intelligence with NPK and geospatial inputs
- Digital twin farm simulation
- PDF/JSON/CSV export buttons
- Real identity provider, permissions, audit logs, and drift monitoring

## Notes

- Missing files are handled gracefully. If `data/processed/final_agri_dataset.csv` is not present, Data Health marks it as missing instead of crashing.
- The current saved model files may emit a scikit-learn version warning if loaded with a newer sklearn than the one used to train them. For production, retrain/export with the deployment sklearn version or pin the runtime to the training version.
