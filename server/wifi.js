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

export function createNetwork(wifi, port) {
  const subnet = new BlockList();
  if (wifi) subnet.addSubnet(wifi.address, Number(wifi.cidr.split('/')[1]), 'ipv4');
  const localHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  const localOrigins = new Set([...localHosts, '127.0.0.1:5173', 'localhost:5173'].map(h => 'http://' + h));
  const wifiHost = wifi ? `${wifi.address}:${port}` : null;
  const isHost = (req) => req.socket.remoteAddress === '127.0.0.1' &&
    req.socket.localAddress === '127.0.0.1' && localHosts.has(req.headers.host) &&
    (!req.headers.origin || localOrigins.has(req.headers.origin));

  return {
    joinUrl: wifiHost ? `http://${wifiHost}/play` : null,
    isHost,
    allows(req) {
      return isHost(req) || Boolean(wifiHost &&
        req.socket.localAddress === wifi.address && subnet.check(req.socket.remoteAddress, 'ipv4') &&
        req.headers.host === wifiHost &&
        (!req.headers.origin || req.headers.origin === 'http://' + wifiHost));
    },
  };
}
