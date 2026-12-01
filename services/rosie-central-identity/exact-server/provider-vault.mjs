const providers = [
  ['deepgram','ROSIE_CORE_DEEPGRAM_API_KEY','speech_transcription'],
  ['cartesia','ROSIE_CORE_CARTESIA_API_KEY','voice_playback'],
  ['anthropic','ROSIE_CORE_ANTHROPIC_API_KEY','ai_design'],
  ['openai','ROSIE_CORE_OPENAI_API_KEY','gpt_models'],
];

export function providerVaultStatus(env, serviceId) {
  if (!/^srv-[a-z0-9]+$/.test(serviceId)) throw new Error('provider_settings_service_invalid');
  const statuses = providers.map(([provider,secret,capability]) => ({
    provider, secret_name:secret, configured:typeof env[secret] === 'string' && env[secret].trim().length >= 16,
    operationally_verified:false, scoped_to_core:true, capabilities:[capability], provider_key_returned:false,
  }));
  return {
    contract:'rosie.core.provider_vault_status.v1',
    mode:'metadata_only',
    settings_url:'https://dashboard.render.com/web/' + serviceId + '/env',
    all_replacement_keys_present:statuses.every(provider => provider.configured),
    all_provider_operations_enabled:false,
    shared_neon_reservations_verified:false,
    customer_provider_access_enabled:false,
    providers:statuses,
    retirement_ready:false,
  };
}

export async function handleProviderVault(name, request, context, {reply,reject,jsonBody,requireAdministrator}) {
  if (name !== 'coreProviderVaultStatus' || !context.providerVault) return null;
  if (request.method !== 'POST') reject('method_not_allowed');
  requireAdministrator(context.actor,context.access);
  if (context.actor.organization !== 'rosie-core-internal' || request.headers.get('origin') !== context.origin ||
      request.headers.get('sec-fetch-site') === 'cross-site') reject('forbidden');
  const body = await jsonBody(request,256);
  if (Object.keys(body).length !== 1 || body.action !== 'status') reject('invalid_request');
  return reply(context.providerVault);
}
