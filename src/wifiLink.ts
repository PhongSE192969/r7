// Accept either the IP printed below the QR or the full player link.
// Construct the destination locally so the address is never sent to Vercel.
export function playerLink(input: string): string | null {
  const match = /^(?:http:\/\/)?(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{1,5}))?(?:\/play)?\/?$/i.exec(input.trim());
  if (!match) return null;
  const octets = match[1].split('.').map(Number);
  const [a, b] = octets;
  const privateIp = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  const port = Number(match[2] || 3001);
  if (!privateIp || octets.some(n => n > 255) || port < 1 || port > 65535) return null;
  return `http://${octets.join('.')}:${port}/play`;
}
