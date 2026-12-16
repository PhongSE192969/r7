import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNetwork, findWifi } from './wifi.js';

const address = '192.168.1.13';
const loopback = '127.0.0.1';
const wifi = { address, family: 'IPv4', internal: false, cidr: address + '/24' };
const network = createNetwork(wifi, 3001);
const request = (remoteAddress, localAddress, origin) => ({
  socket: { remoteAddress, localAddress },
  headers: { host: localAddress + ':3001', origin },
});

test('Prefer Wi-Fi over virtual adapters and hide QR when offline', () => {
  const virtual = { 'VMware Network Adapter VMnet1': [{ ...wifi, address: '192.168.65.1' }] };
  assert.equal(findWifi({ ...virtual, 'Wi-Fi': [wifi] }), wifi);
  assert.equal(network.joinUrl, 'http://192.168.1.13:3001/play');
  const offline = createNetwork(findWifi(virtual), 3001);
  assert.equal(offline.joinUrl, null);
  assert.ok(offline.allows(request(loopback, loopback)));
  assert.ok(!offline.allows(request('192.168.1.2', address)));
});

test('Only loopback hosts the game, other Wi-Fi clients can play', () => {
  const phone = request('192.168.1.23', address, 'http://192.168.1.13:3001');
  assert.ok(network.isHost(request(loopback, loopback)));
  assert.ok(network.allows(phone));
  assert.ok(!network.isHost(phone));
  assert.ok(!network.allows(request('192.168.2.23', address)));
  assert.ok(!network.allows(request('192.168.1.23', '192.168.65.1')));
  assert.ok(!network.allows(request(loopback, loopback, 'https://example.org')));
});
