# SENTIMI — Specifiche PWA v6

**SENTIMI** = **S**coperta **E**motiva con **N**uove **T**ecnologie **I**ntelligenti in **M**usei **I**nterattivi.

Claim operativo: **Il museo che ti ascolta.**

SENTIMI è una piattaforma PWA esportabile per trasformare musei, pinacoteche, chiese, chiostri, siti archeologici, borghi, biblioteche e mostre temporanee in esperienze emotive, narrative e multisensoriali.

La piattaforma deve supportare:

1. modalità **Solo**;
2. modalità **Live Gruppi con capogruppo esterno**;
3. modalità **Live Gruppi con guida interna**;
4. modalità **Event / Performance** con artisti contemporanei e regia multisensoriale.

---

## 1. Principi fondamentali

- La piattaforma non fa diagnosi psicologiche.
- Usa formule come “disposizione emotiva”, “energia del gruppo”, “bisogno narrativo”, “direzione del percorso”.
- I partecipanti live sono anonimi.
- I dati individuali non devono essere mostrati alla guida o al capogruppo.
- L’AI deve usare contenuti validati dal luogo culturale.
- La narrazione AI deve essere controllata da RAG locale e fallback statici.
- L’audio standard deve essere fruito con **cuffiette/auricolari** per non disturbare altri visitatori.
- La cassa bluetooth è solo opzionale per eventi, sale dedicate, performance o museo chiuso.

---

## 2. Stack consigliato

### Frontend

- PWA responsive.
- React + TypeScript oppure Vue 3 + TypeScript.
- Routing per visitatore, live session, guida, admin.
- Supporto QR code.
- Audio player con trascrizione testuale.
- Modalità offline parziale per contenuti prevalidati.

### Backend

- PHP/Laravel oppure PHP nativo strutturato con API REST.
- Database MySQL o PostgreSQL.
- Storage locale o S3-compatible per immagini/audio.
- RBAC per ruoli e policy.

### AI locale

- Ollama locale.
- Modello base: Llama 3.2.1.
- Provider configurabile da `.env`.
- RAG locale su opere, dettagli, sale, percorsi, tag emotivi, testi curatorali.
- Fine-tuning/LoRA/QLoRA solo in fase successiva.

Esempio `.env`:

```env
APP_NAME=SENTIMI
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:1b
AI_TEMPERATURE=0.5
AI_MAX_TOKENS=900
AI_ENABLE_RAG=true
AI_FALLBACK_STATIC=true
```

Adeguare `OLLAMA_MODEL` al nome reale installato in Ollama, ad esempio `llama3.2`, `llama3.2:1b`, `llama3.2:3b` o altro tag disponibile localmente.

---

## 3. Ruoli

### Admin

Può gestire luoghi, sale, mappe, opere, dettagli, emozioni, percorsi, contenuti sensoriali, utenti, ruoli, prompt, fonti RAG e report.

### Curatore

Può validare opere, dettagli, percorsi, domande, testi e narrazioni.

### Guida interna

È una guida, educatore o mediatore del luogo culturale. Può avviare sessioni live avanzate, usare varianti di regia, vedere dashboard completa, attivare trigger sensoriali, rigenerare narrazioni controllate e scaricare report anonimi.

### Capogruppo esterno

È docente, accompagnatore, tour leader, referente associazione o team leader. Può avviare solo sessioni prevalidate, vedere dati aggregati, seguire il timer, leggere domande guida e attivare manualmente trigger semplici.

### Partecipante anonimo

Accede con QR, risponde al questionario, segue percorso, ascolta audio in cuffiette, lascia parole o scelte finali.

---

## 4. Modalità Solo

Flusso:

1. scansione QR del luogo o dell’opera;
2. scelta lingua;
3. scelta durata;
4. micro-questionario emotivo anonimo;
5. calcolo disposizione emotiva;
6. proposta percorso;
7. mappa con tappe;
8. narrazione opera/dettaglio;
9. audio in cuffiette + trascrizione;
10. eventuale stimolo sensoriale o partecipativo;
11. uscita con parola finale e cartolina digitale.

Output esempio:

```text
Dalle tue risposte emerge un bisogno di quiete e ricomposizione.
Ti proponiamo un percorso breve: dalla tensione alla presenza.
```

---

## 5. Modalità Live Gruppi

La modalità Live deve avere due varianti.

### 5.1 Live con capogruppo esterno

Pensata per scuole, associazioni, gruppi turistici e team aziendali.

Funzioni:

- creare sessione da template prevalidato;
- generare QR di ingresso;
- far rispondere il gruppo a 3-7 domande;
- vedere solo media aggregata;
- ricevere percorso suggerito;
- consultare mappa;
- seguire timer;
- leggere domande guida;
- attivare manualmente audio/profumo/tisana quando previsto;
- chiudere sessione con parola finale.

Limiti:

- non modifica opere;
- non modifica prompt;
- non rigenera liberamente testi;
- non vede dati individuali;
- non esporta dataset completi.

### 5.2 Live con guida interna

Pensata per guida museale, educatore, curatore o mediatore.

Funzioni avanzate:

- creare sessioni libere o da template;
- scegliere obiettivo emotivo;
- usare dashboard live avanzata;
- gestire varianti se il gruppo è agitato, stanco, silenzioso, partecipe o in ritardo;
- rigenerare narrazioni AI solo su fonti RAG validate;
- attivare trigger sensoriali;
- annotare osservazioni curatorali;
- generare report anonimo finale.

---

## 6. Flusso Live multisensoriale SENTIMI

Esempio base:

1. Il gruppo entra e scansiona un QR code.
2. La PWA invita ogni partecipante a scegliere una tisana tra 3 opzioni.
3. Ogni partecipante risponde a un primo questionario anonimo.
4. Il sistema calcola la media emotiva del gruppo.
5. Il capogruppo o la guida vede la dashboard.
6. La PWA mostra la mappa del luogo.
7. Il gruppo raggiunge una sala, un reperto o un’opera individuata dal curatore.
8. La narrazione viene generata o selezionata in base all’obiettivo emerso.
9. Se previsto, viene diffuso un profumo o avviato un sottofondo audio.
10. L’audio standard è personale tramite cuffiette; la cassa è usata solo in eventi autorizzati.
11. Alla fine il gruppo lascia parole o scelte finali.
12. Il sistema genera una restituzione poetica e un report aggregato.

---

## 7. Audio e dispositivi

### Standard

- Audio in cuffiette/auricolari.
- Ogni audio deve avere trascrizione.
- Il partecipante deve poter scegliere solo testo, solo audio o audio + testo.

### Opzionale

- Cassa bluetooth solo per eventi, performance, sale isolate o museo chiuso.
- Profumatore bluetooth o manuale: per MVP usare trigger manuale assistito.
- Dispenser/profumatore non deve essere requisito bloccante.

---

## 8. Sensory items

Gestire beni materiali e stimoli sensoriali:

- tisane;
- profumi;
- audio narrativi;
- paesaggi sonori;
- cuffiette/auricolari;
- casse bluetooth opzionali;
- installazioni partecipative;
- parole, colori, gesti, segni.

Ogni elemento deve avere:

```text
id
type: tea | scent | audio | visual | participatory | device
name
description
emotion_tags
intensity
safety_notes
file_path opzionale
is_active
```

---

## 9. Modello dati minimo

```sql
places
- id
- name
- type
- description
- address
- access_rules

rooms
- id
- place_id
- name
- description
- map_x
- map_y

works
- id
- place_id
- room_id
- title
- author
- period
- description
- image_path
- visibility_notes

work_details
- id
- work_id
- title
- description
- emotion_tags
- observation_prompt

emotions
- id
- name
- axis
- color
- description
- safe_copy

paths
- id
- place_id
- title
- start_emotion
- target_direction
- duration_minutes
- audience_type
- is_template

path_steps
- id
- path_id
- work_id
- detail_id
- order_index
- instruction
- question
- gesture
- sensory_trigger_id

live_sessions
- id
- place_id
- leader_id
- leader_type: group_leader | internal_guide
- title
- status: draft | active | closed
- access_code
- duration_minutes
- dominant_emotion
- target_direction
- created_at
- started_at
- ended_at

live_participants
- id
- session_id
- anonymous_token
- created_at

live_answers
- id
- session_id
- participant_id
- question_id
- answer_value
- emotion_tag
- intensity

sensory_items
- id
- place_id
- type
- name
- description
- emotion_tags
- safety_notes
- file_path
- is_active

devices
- id
- place_id
- type
- name
- connection_notes
- is_active

sensory_triggers
- id
- path_step_id
- sensory_item_id
- trigger_mode: manual | assisted | automatic_future
- instruction_for_guide

ai_sources
- id
- place_id
- source_type
- title
- content
- metadata_json
- approved

ai_logs
- id
- session_id
- prompt_hash
- retrieved_sources_json
- output
- approved
- created_at
```

---

## 10. API minime

### Public PWA

```http
GET /api/places/{place}/public
POST /api/solo/start
POST /api/solo/{session}/answers
GET /api/solo/{session}/path
POST /api/solo/{session}/final
```

### Live

```http
POST /api/live-sessions
GET /api/live-sessions/{session}
POST /api/live-sessions/{session}/join
POST /api/live-sessions/{session}/answers
GET /api/live-sessions/{session}/aggregate
POST /api/live-sessions/{session}/start
POST /api/live-sessions/{session}/next-step
POST /api/live-sessions/{session}/trigger/{trigger}
POST /api/live-sessions/{session}/close
GET /api/live-sessions/{session}/report
```

### Admin

```http
GET /api/admin/places
POST /api/admin/places
PUT /api/admin/places/{id}
DELETE /api/admin/places/{id}

CRUD /api/admin/rooms
CRUD /api/admin/works
CRUD /api/admin/work-details
CRUD /api/admin/emotions
CRUD /api/admin/paths
CRUD /api/admin/sensory-items
CRUD /api/admin/devices
CRUD /api/admin/ai-sources
```

### AI

```http
POST /api/ai/generate-narration
POST /api/ai/generate-live-summary
POST /api/ai/generate-final-card
POST /api/ai/test-prompt
```

---

## 11. OllamaProvider

Creare un servizio backend `OllamaProvider`.

Responsabilità:

- leggere configurazione da `.env`;
- chiamare Ollama `/api/chat` o `/api/generate`;
- gestire timeout;
- gestire fallback statico;
- registrare prompt/output in `ai_logs`;
- validare che l’output non contenga diagnosi;
- obbligare l’output a JSON quando richiesto.

Pseudo-struttura:

```php
class OllamaProvider
{
    public function generateNarration(array $context): AiResponse
    {
        // 1. recupera fonti RAG validate
        // 2. costruisce prompt controllato
        // 3. chiama Ollama
        // 4. valida output
        // 5. se errore, fallback statico
    }
}
```

---

## 12. Prompt base AI

System prompt:

```text
Sei il motore narrativo di SENTIMI.
Generi testi culturali, poetici e accessibili per luoghi culturali.
Non fai diagnosi psicologiche.
Non dire mai che una persona o un gruppo è depresso, malato, ansioso clinicamente o fragile.
Usa formule come disposizione emotiva, energia, bisogno di quiete, apertura, tensione, meraviglia.
Parla solo delle opere, dei dettagli e degli spazi presenti nel contesto fornito.
Se non hai fonti sufficienti, restituisci un fallback e chiedi approvazione curatoriale.
Ogni output deve essere breve, concreto e collegato a un dettaglio fisico osservabile.
```

Output JSON consigliato:

```json
{
  "title": "",
  "intro": "",
  "observation_detail": "",
  "guide_question": "",
  "gesture": "",
  "audio_text": "",
  "safety_note": ""
}
```

---

## 13. RBAC e policy

Backend obbligatorio:

- `group_leader` può avviare solo sessioni prevalidate.
- `group_leader` non può modificare contenuti curatorali.
- `internal_guide` può usare funzioni avanzate ma solo su luogo assegnato.
- `admin` può gestire tutto.
- Il frontend può nascondere pulsanti, ma il backend deve bloccare gli accessi non autorizzati.

---

## 14. MVP prioritario

### MVP 1

- Branding SENTIMI.
- PWA visitatore.
- Questionario base.
- Modalità Solo.
- Modalità Live capogruppo.
- QR sessione.
- Media emotiva aggregata.
- Mappa semplice.
- Percorsi statici prevalidati.
- Audio con cuffiette + trascrizione.

### MVP 2

- Dashboard admin.
- CRUD luoghi/opere/dettagli/emozioni/percorsi.
- Live guida interna.
- Trigger manuali per profumi/tisane/audio.
- Report anonimo.

### MVP 3

- Ollama + RAG locale.
- Generazione narrativa controllata.
- Prompt testing.
- Log e validazione curatoriale.

### Fase successiva

- Fine-tuning/LoRA/QLoRA.
- Device automation reale.
- Installazioni artistiche interattive.
- Event/performance.

---

## 15. Criteri di accettazione

- Un visitatore può completare un percorso Solo senza login.
- Un capogruppo può creare una sessione live, mostrare QR e vedere dati aggregati.
- Una guida interna può condurre una sessione con mappa, tappe, timer, domande e trigger.
- Nessun partecipante live viene identificato nominalmente.
- L’audio non parte automaticamente in sala: viene fruito da dispositivo personale o attivato in contesti autorizzati.
- Ogni audio ha trascrizione.
- La dashboard admin permette di configurare almeno un luogo completo.
- Ollama può essere disattivato senza bloccare la PWA.
- In assenza di AI, il sistema usa percorsi e testi statici.
- Nessun testo generato deve contenere diagnosi o affermazioni cliniche.

---

## 16. Nota finale per Claude Code

Realizzare prima una struttura modulare e funzionante. Non puntare subito all’automazione hardware completa. Il valore iniziale è dato da:

1. flusso semplice per il visitatore;
2. sessione live aggregata;
3. dashboard chiara per guida/capogruppo;
4. contenuti culturali validati;
5. audio personale in cuffiette;
6. AI locale controllata tramite Ollama e RAG.
