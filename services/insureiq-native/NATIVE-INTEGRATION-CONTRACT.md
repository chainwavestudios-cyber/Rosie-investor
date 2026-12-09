# InsureIQ native UI integration contract

Recovered from user-owned app `6ae799f05cb5944c6a12fce7`, source commit `a770a49f23c78a3105f6a779a68809f7fdd20ceb`. The verified preserved copy is `recovery/insureiq-original-a770a49.zip`; its adjacent manifest records every source-file hash. No records or environment credentials were exported with this source.

## Browser transport

- Core start: `GET /auth/core/start?core_workspace=<requested-workspace-uuid>&returnTo=<same-origin-path>`. The workspace parameter is only a requested destination; Core must authorize it.
- Core callback: `/auth/core/callback`; browser code never exchanges a Core code or handles an app secret.
- Session: `GET /api/insureiq/auth/me` returns `{contract:'rosie.core.workspace.v1',user,workspace,csrfToken,supportSession}`. The user must have `id` and `agency_id===workspace.id`. User role, seat and workspace are server-derived. No bearer token is exposed.
- Writes and entity reads: same-origin cookies and `X-CSRF-Token`. The CSRF value lives only in module memory. A 401 clears local private state and is never retried automatically.
- Entity: `POST /api/insureiq/entities/:entity` with `{operation,id?,data?,filter?,sort?,limit?,skip?,groupBy?}`. The server must ignore/reject any client tenant, role or actor authority.
- Function: `POST /api/insureiq/functions/:name`, original JSON input, raw domain JSON response. The UI compatibility client wraps it as `{data:response}` for existing screens.
- Upload: multipart `POST /api/insureiq/files`, `file` and `visibility` fields. Native file storage must be configured before this route accepts uploads; public selection must never make confidential data public by default.
- Logout: `POST /api/insureiq/auth/logout` with CSRF; native server revokes the Core token and its local session.

List/filter return `{items:[records]}`; get/create/update return one record; bulkCreate returns an array. Count returns a number. Aggregate returns `{rows:[{stage,count}]}` for the dashboard's `groupBy:'stage'` query. `filter(query,{sort,limit,skip})` and positional legacy pagination are both normalized by the adapter.

## Core CRM walkthrough

There are no `agentDashboard`, `adminDashboard`, `profile` or `leads` backend function names in the recovered UI. Both roles use the same Home view with server-scoped entity queries; management controls are role gated.

| Screen / operation | Request | Response used by the UI |
| --- | --- | --- |
| Workspace shell | Agency.get(workspaceId), Seat.filter({agency_id}), User.filter({agency_id}) for an administrator | Agency record; `{items:seats}`; `{items:users}` |
| Phone status on every protected page | `insureDialer` `{action:'status'}` | `ready`, `message`, and configuration booleans. Use `ready:false` for an unenrolled provider. |
| Operator UI gate | `insurePlatformOperatorStatus` `{action:'check'}` | Only `{ok:true,verified:true,user_id,agency_id,authorization:'platform_operator_ui_only'}` grants the operator UI. Ordinary workspace admin is not platform authority. |
| Home metrics | Lead/Prospect/Client/CallRecord/KnowledgeSource.count, Prospect.filter, AuditEvent.filter, Prospect.aggregate | Numbers; `{items}`; `{rows:[{stage,count}]}` |
| Lead CSV import | Lead.bulkCreate(array), then AuditEvent.bulkCreate(array) | Arrays of newly created rows. Enforce server actor stamping and tenant binding. |
| Local lead checks | `leadValidate` `{lead_ids?:string[]}` (empty object checks the pending vault) | `{checked,valid,risky,rejected,message}`. Preserve `dnc_status:'not_checked'` and `litigation_status:'not_checked'`. |
| Screening service status | `vaultServices` `{action:'list'}` | `{services:[...]}`. Empty/no provider must not imply successful screening. |
| Lead assignment | `assignLead` `{lead_id,member_id}` | `{prospect_id,already_assigned}`. Requires validated lead, settled clear vendor screening receipt and verified state license before assignment. |
| Batch routing | `distributeInsuranceLeads` `{mode,limit:20,product,state,max_per_producer}` | `{assigned,skipped,message}`; same receipt/license constraints as individual assignment. |
| Create prospect | Prospect.create({full_name,email,phone,city,state,source,notes?,owner_id,stage:'new',heat:'warm',intent_score:0,profile_depth:0,next_action,next_action_date}) | Created record with id; owner and workspace must be derived/validated on server. |
| Prospect profile | Prospect.get(id), CallRecord.filter({prospect_id}), AuditEvent.filter({entity_id}), CrmTask.filter({entity_type:'Prospect',entity_id}) | Record and `{items}` pages. |
| Tasks and stage | CrmTask.create/update; Prospect.update(id,{stage}) or `{next_action}`; AuditEvent.create | Updated/created records; server stamps actor. |
| Convert to client | `convertProspect` `{prospect_id,policies:[{carrier,product,policy_number,annual_premium,status,effective_date}],next_review_date}` | `{client_id,already_converted}`; browser navigates to `/clients/:id`. |
| Client profile | Client.filter({agency_id,id},{limit:1}); Client.update(id,patch) | `{items:[client]}`; updated record. |

### Recovered assignment defect

The original `assignLead/entry.ts` has a duplicated nested conditional claim: the first writes `status:'claiming'`, while the next still requires `status:'validated'`. It also references inner-scope `prospect`/`existing` variables outside that scope. Do not execute it unchanged. Use one transaction to validate, claim, create/find the linked prospect and finalize the lead. Keep the screening and license requirements. Conversion similarly needs uniqueness and a transaction to prevent concurrent duplicate clients.

## Provider status boundaries

The original screens are preserved. A built screen is not an active provider enrollment. The native registry must report a precise unavailable state for any missing provider and return a non-2xx response for unsupported execution. It must not redirect execution to a retired platform, create invented receipts or fabricate results.

| Capability | Native data/UI that can remain available | Execution requiring separate enrollment |
| --- | --- | --- |
| Core identity | Verified organization, seat, local session and workspace-bound CRM | Provider consent is not included in identity verification. |
| Lead vault | Import, local email/phone formatting, duplicates, recorded history | `screening` email/DNC/litigator checks; `vaultServices` paid execution; assignment without the required actual receipt. |
| AI / BOB | Existing coaching, university and scenario screens; stored training records where the native store allows them | `bobAsk`, `bobCoach`, `insureBobSimulator`, `insureBobUniversityAI`, `insureBobVoiceGateway`, `insureEmailStudio`, and AI execution through `aiControl`/gateway. |
| Voice / live assistance | Existing phone controls, explicit disconnected status, recorded call data | Twilio token issuance/provisioning/dialing/recording; Deepgram/AI processing; `insureDialer`, `twilioComms`, `existingTwilio`, `liveIntelligence` execution. The media relay alone does not authorize these. |
| Email | Template, campaign draft and event-record UI | `insuranceEmailOps` dispatch, provider OAuth, outbound message sending and AI generation. No send occurs in verification. |
| Google / Dropbox / Microsoft / HubSpot | Integration catalog and saved preferences | `coreInsureConnector`, `googleIntegration`, `microsoftIntegration`, `hubspotIntegration`, `hubspotImport`, `calendarSnapshot` provider operations until native workspace grants and adapters exist. The legacy personal Calendar connector is removed. |
| Knowledge / products | Existing organization-scoped records and review screens | File storage, document extraction, embedding/generation and shared certified distribution require the actual native service. |
| Billing / finance | Preserved product screens, actual native status where available | Stripe operations, purchase/metering, balance changes, ledger migrations and paid service activation. Existing financial ledger is not silently copied or changed. |
| Legacy encrypted vault | Explicit pending-migration state; ordinary native CRM does not request a data key | Browser key collection/replacement, legacy ciphertext decryption and vault writes require a separate verified recovery. `Agency.data_key` is never returned to the UI. |
| Abracadabra | Native Core information link `/services/abracadabra`, recorded privacy preference | Customer pairing, encrypted sync and Core grants remain disabled without native enrollment. |

## Support integration

The root HTML contains Core's shared Captain Patch stylesheet and launcher once. It advertises static route templates only. The router supplies the matched template, never concrete record IDs or queries. The auth provider sets `data-rosie-support-session` only from a server-provided random UUIDv4, clears it on sign-out/session change, and never puts a session credential or tenant ID there.

The server must allow `https://core.rosieai.tech` in CSP `frame-src` and register the exact origin/route templates in Core. A shipped launcher does not by itself prove ticket/voice commissioning.

## Validation at frontend handoff

- Exact 433-file source export verified by SHA-256 against the pinned commit; 2,415,736 source bytes; original logos copied locally with hashes.
- Native Vite production build passed. Original unused-import lint errors were removed; lint passed afterward.
- Seven focused native transport tests pass: parallel session bootstrap, CSRF/cookies, workspace mismatch rejection, stale-session invalidation, explicit provider errors, no mutation replay after 401, origin-safe API and Core navigation.
- Six additional native capability-status tests pass: read-only status dispatch, no fabricated billing/usage, provider mutations declined, trusted scope, storage-error propagation, administrator gates and honest Abracadabra metadata.
- Focused native transport typechecking passes.
- Full recovered JavaScript typecheck reports substantial existing Radix/React prop inference debt. It has not been disabled; a successful build or focused test run must not be described as a clean full typecheck.

Hosted Core login, real data persistence, tenant denial, refresh/logout and provider enrollment require the integrated server acceptance run.
