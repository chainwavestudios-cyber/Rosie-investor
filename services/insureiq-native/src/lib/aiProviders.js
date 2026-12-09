export const AI_PROVIDERS=[
 {key:'deepgram',label:'Deepgram',blurb:'Speech transcription and voice processing.'},
 {key:'claude',label:'Claude',blurb:'Coaching, reasoning and long-form drafting.'},
 {key:'openai',label:'OpenAI',blurb:'Structured extraction, answers and summarization.'},
 {key:'gemini',label:'Gemini',blurb:'Research and supported text intelligence.'},
];
export const AI_CAPABILITIES=[
 {key:'bob',label:'BOB Training',blurb:'Simulated insurance scenarios and the agent answer desk.'},
 {key:'live_qa',label:'Live Q&A',blurb:'Questions asked during a customer call.'},
 {key:'live_coach',label:'Live AI Coach',blurb:'Call evaluation and coaching.'},
 {key:'intent_engine',label:'Intent Engine',blurb:'Intent extraction and lead scoring.'},
 {key:'objection_engine',label:'Objection Detection',blurb:'Objection identification and suggested responses.'},
 {key:'profile_builder',label:'Prospect & Client Profile Builder',blurb:'Profile updates based on sourced interactions.'},
 {key:'rosie_assistant',label:'Rosie Everyday Assistant',blurb:'Agent errands, follow-ups and administrative tasks.'},
 {key:'ai_search',label:'AI Search & Research',blurb:'Product and knowledge-base research.'},
 {key:'knowledge_ingestion',label:'Knowledge Ingestion',blurb:'Document classification and summarization.'},
 {key:'voice_agent',label:'Inbound Voice Agent',blurb:'Inbound calling and appointment verification.'},
 {key:'communication_ai',label:'Communication Intelligence',blurb:'Message intelligence and communications support.'},
];
export function maskKey(value){return value?value.slice(0,13)+'••••':'—'}
export function centsLabel(cents){return String(Number(cents||0).toFixed(2))+'¢'}
