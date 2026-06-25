# SENTIMI — Il museo che ti ascolta

**S**coperta **E**motiva con **N**uove **T**ecnologie **I**ntelligenti in **M**usei **I**nterattivi

Piattaforma PWA per trasformare musei, pinacoteche, chiese, chiostri e siti culturali in esperienze emotive, narrative e multisensoriali.

---

## Struttura del progetto

```
SENTIMI/
├── backend/        Laravel 11 — API REST
└── frontend/       React 18 + TypeScript — PWA
```

---

## Stack

| Layer      | Tecnologia                                  |
|------------|---------------------------------------------|
| Frontend   | React 18 + TypeScript, Vite, Tailwind CSS   |
| PWA        | vite-plugin-pwa (Workbox)                   |
| State      | Zustand (persistente)                       |
| Backend    | Laravel 11 + Sanctum + Spatie Permission    |
| Database   | MySQL / PostgreSQL                          |
| AI locale  | Ollama (Llama 3.2) + RAG su fonti validate  |

---

## Avvio rapido

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`  
Backend API: `http://localhost:8000/api`

---

## Utenti di default (seeder)

| Email                  | Password    | Ruolo          |
|------------------------|-------------|----------------|
| admin@sentimi.it       | sentimi2024 | admin          |
| guida@sentimi.it       | sentimi2024 | internal_guide |
| capogruppo@sentimi.it  | sentimi2024 | group_leader   |

---

## Flussi MVP 1

### Visitatore Solo
1. `/` → scegli "Visita Solo"
2. `/solo/start?place=1` → lingua + durata
3. `/solo/questionnaire` → 3 domande emotive
4. `/solo/path` → percorso proposto + mappa
5. `/solo/work/0…N` → narrazione opera + audio
6. `/solo/final` → parola finale + cartolina

### Partecipante Live
1. `/` → "Unisciti a un gruppo" → inserisci codice
2. `/live/join/:code` → 2 domande anonime
3. Attesa: la guida conduce la sessione

### Leader / Guida
1. `/login` → accedi con credenziali
2. `/leader` → crea sessione, mostra QR, vedi aggregato
3. Dashboard: avvia sessione, prossima tappa, chiudi

---

## AI (Ollama)

Configurare `.env` backend:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:1b
AI_ENABLE_RAG=true
AI_FALLBACK_STATIC=true
```

Se Ollama non è disponibile, la piattaforma usa automaticamente testi statici prevalidati — **nessun blocco della PWA**.

System prompt: non diagnostico, poetico, ancorato a dettagli fisici osservabili. Output vietato se contiene contenuti clinici.

---

## Ruoli

| Ruolo          | Permessi                                              |
|----------------|-------------------------------------------------------|
| admin          | tutto                                                 |
| curator        | validazione opere, percorsi, fonti AI                 |
| internal_guide | sessioni libere, dashboard avanzata, trigger sensoriali |
| group_leader   | solo sessioni da template, dati aggregati, timer      |

I dati individuali dei partecipanti non sono mai visibili a guida o capogruppo.

---

## MVP Roadmap

- **MVP 1** ✅ — PWA visitatore, Solo mode, Live capogruppo, QR, aggregato emotivo, audio + trascrizione
- **MVP 2** — Dashboard admin CRUD, Live guida interna, trigger sensoriali, report anonimi
- **MVP 3** — Ollama + RAG, generazione narrativa controllata, prompt testing, log curatoriali
- **Fase 4** — Fine-tuning/LoRA, device automation, performance artistiche
