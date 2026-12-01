import {isIP} from 'node:net';

// Render's public edge overwrites CF-Connecting-IP for this web service.
// https://render.com/articles/host-pocketbase-on-render
export function renderClientAddress(value) {
  if(typeof value!=='string' || value.length>45 || value.includes('%'))return null;
  const family=isIP(value);
  if(family===4)return value;
  if(family===6)return new URL('http://['+value+']/').hostname.slice(1,-1);
  return null;
}
