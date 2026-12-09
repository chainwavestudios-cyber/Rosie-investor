/** Build the staging pool configuration without allowing DSN options to override TLS or pool limits. */
export function bridgeDatabasePoolOptions(databaseUrl) {
 let parsed;
 try { parsed=new URL(databaseUrl); } catch { throw Error('invalid_database_url'); }
 if(!['postgres:','postgresql:'].includes(parsed.protocol)||!parsed.hostname||
    parsed.hostname==='localhost'||parsed.hash||!parsed.username||!parsed.password||
    !parsed.pathname||parsed.pathname==='/') throw Error('invalid_database_url');
 // node-postgres merges parsed connection-string options over explicit options.
 // Accept only a single conventional TLS mode, then remove it so the explicit
 // certificate-verifying configuration below is the sole TLS authority.
 const options=[...parsed.searchParams.entries()];
 if(options.length>1||options.some(([name,value])=>name!=='sslmode'||!['require','verify-full'].includes(value)))
   throw Error('unapproved_database_url_options');
 parsed.search='';
 return {connectionString:parsed.toString(),ssl:{rejectUnauthorized:true},max:3,
   connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:10000};
}
