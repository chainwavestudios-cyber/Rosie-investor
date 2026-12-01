const contract='rosie.core.vip_support_activation_status.v1';

// Core's existing vault projection contains presence-only booleans. Only the three applicable flags leave this read.
function installed(vault,name){
  if(vault?.contract!=='rosie.core.provider_vault_status.v1'||vault.mode!=='metadata_only'||!Array.isArray(vault.providers))return null;
  const entries=vault.providers.filter(row=>row?.provider===name && row.scoped_to_core===true);
  return entries.length===1 && typeof entries[0].configured==='boolean'?entries[0].configured:null;
}

export async function handleVipReadiness(name,request,{actor,access,origin,providerVault},{reply,requireAdministrator,jsonBody}){
  if(name!=='coreVipSupportReadiness')return null;
  if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
  try{requireAdministrator(actor,access);}catch{return reply({error:'admin_required'},403);}
  if(actor.organization!=='rosie-core-internal'||request.headers.get('origin')!==origin||
     (request.headers.has('sec-fetch-site')&&request.headers.get('sec-fetch-site')!=='same-origin'))return reply({error:'admin_required'},403);
  let body;
  try{body=await jsonBody(request,200);}catch(e){
    return e.code==='payload_too_large'?reply({error:'request_too_large'},413):reply({error:'invalid_json'},400);
  }
  if(Object.keys(body).length!==1||body.action!=='status')return reply({error:'status_only'},400);

  const credentials={twilio_account:null,twilio_api_key:null,twilio_voice_application:null,
    deepgram_configured:installed(providerVault,'deepgram'),cartesia_configured:installed(providerVault,'cartesia'),
    dialogue_configured:installed(providerVault,'anthropic')};
  const blockedBy=['twilio_voice_application_routing_unverified','native_voice_token_issuer_unavailable',
    'native_signed_voice_webhook_unavailable','native_core_streaming_relay_unavailable',
    'rosie_live_audio_call_not_yet_tested','captain_patch_live_call_handoff_not_yet_observed_for_this_user',
    'other_products_identity_and_tenant_context_not_yet_bound','lieutenant_bolt_engineering_escalation_not_verified'];
  if(Object.values(credentials).includes(false))blockedBy.unshift('credential_provisioning_incomplete');
  return reply({ok:true,contract,checked_at:new Date().toISOString(),scope:'authenticated_core_admin_staging',
    agent_gateway:{reachable:null,registered_agents:null,automatic_execution_enabled:false,worker_runtime_verified:false,
      core_signer_configured:null,source:'neon_staging_durable_gateway',reason:'native_readiness_probe_not_requested',
      note:'Current gateway reachability and worker registration have not been checked.'},
    shared_bridge:{reachable:null,source:'existing_rosie_render_bridge',reason:'native_health_probe_not_requested',
      note:'Current transport health has not been checked.'},
    voice:{connected:false,call_ready:false,core_streaming:{ready:false,configured:null,reason:'native_core_streaming_relay_unavailable'},
      core_streaming_bridge_ready:false,core_streaming_can_attempt:false,rosie_pilot_ready:false,manual_browser_test_ready:false,
      pilot_scope:'signed_core_admin_call_with_receipt_gated_in_call_patch_handoff',patch_in_call_routing_installed:false,
      patch_verified_handoff_receipts:null,patch_in_call_observed_for_user:false,patch_external_number_transfer:false,
      credential_presence:credentials,provider:{verified:false,reason:'twilio_rest_audit_not_run',lookup_state:'not_requested'},
      provider_network_verified:false,twilio_voice_sdk_ready:false,media_bridge_authorized:false,recording_consent_flow_verified:false,
      guardian_wake_ack_verified:false,blocked_by:blockedBy},
    text:{connected:false,submit_ready:false,blocked_by:['authenticated_tenant_scoped_guardian_intake_unverified','durable_support_ticket_ack_not_accepted']},
    radio:{connected:false,playback_ready:false,blocked_by:['licensed_content_and_provider_stream_not_approved']},
    agents:{connected:false,auto_wake_ready:false,registered_agents:null,blocked_by:['agent_gateway_current_readiness_unverified',
      'core_gateway_signed_outbox_and_worker_executor_not_accepted','core_lieutenant_worker_lease_and_persistent_dispatch_not_accepted']},
    note:'Native Core has no verified call route or caller-scoped handoff receipt read. Unknown configuration, service reachability and counts are reported as null.'});
}
