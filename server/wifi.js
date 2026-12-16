import { networkInterfaces } from 'node:os';
import { BlockList } from 'node:net';

// Pick the physical Wi-Fi adapter, never a VM, VPN or WSL interface.
export function findWifi(interfaces = networkInterfaces()) {
  for (const [name, addresses] of Object.entries(interfaces)) {
    if (!/^(wi-?fi( \d+)?|wireless network connection( \d+)?|wlan\d*|wlp\w+)$/i.test(name)) continue;
    const wifi = addresses.find((entry) =>
      entry.family === 'IPv4' && !entry.internal && entry.cidr &&
      !entry.address.startsWith('169.254.')
    );
    if (wifi) return wifi;
  }
  return null;
}

function isLoopback(addr) {
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
}

function sameOrigin(req) {
  if (!req.headers.origin) return true;
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export function createNetwork(wifi, port) {
  const subnet = new BlockList();
  if (wifi) subnet.addSubnet(wifi.address, Number(wifi.cidr.split('/')[1]), 'ipv4');
  const localHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  const localOrigins = new Set([...localHosts, '127.0.0.1:5173', 'localhost:5173'].map(h => 'http://' + h));
  const wifiHost = wifi ? `${wifi.address}:${port}` : null;
  const publicBase = process.env.PUBLIC_URL ? process.env.PUBLIC_URL.replace(/\/+$/, '') : null;
  const isHost = (req) => isLoopback(req.socket.remoteAddress) &&
    isLoopback(req.socket.localAddress) && localHosts.has(req.headers.host) &&
    (!req.headers.origin || localOrigins.has(req.headers.origin)) &&
    !req.headers['x-forwarded-for'] && !req.headers['x-forwarded-host'] && !req.headers['cf-connecting-ip'];

  return {
    joinUrl: publicBase ? `${publicBase}/play` : (wifiHost ? `http://${wifiHost}/play` : null),
    isHost,
    allows(req) {
      if (isHost(req)) return true;
      if (wifiHost &&
        req.socket.localAddress === wifi.address && subnet.check(req.socket.remoteAddress, 'ipv4') &&
        req.headers.host === wifiHost &&
        (!req.headers.origin || req.headers.origin === 'http://' + wifiHost)) {
        return true;
      }
      // Allow reverse-proxy / tunnel connections forwarded through loopback (e.g. cloudflared, ngrok).
      return isLoopback(req.socket.remoteAddress) && Boolean(req.headers.host) && sameOrigin(req);
    },
  };
}
