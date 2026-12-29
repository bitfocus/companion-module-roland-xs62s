import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Switcher } from '../src/switcher.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('waits for each answer before sending the next command', async (t) => {
	const { connect } = net.Socket.prototype
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	// The switcher always uses port 8023
	t.mock.method(net.Socket.prototype, 'connect', function () {
		return connect.call(this, server.address().port, '127.0.0.1')
	})
	const connected = Promise.withResolvers()
	const refused = Promise.withResolvers()
	const device = new Switcher(
		{ host: '127.0.0.1' },
		{
			onStatus: (status) => status === 'ok' && connected.resolve(),
			onLog: (level, message) => level === 'warn' && refused.resolve(message),
		},
	)
	t.after(() => {
		device.destroy()
		server.close()
	})
	const [socket] = await once(server, 'connection')
	await connected.promise
	const received = async () => (await once(socket, 'data')).toString()
	device.send('PGM:7')
	device.send('CUT')
	assert.equal(await received(), '\x02PGM:7;')
	socket.write('\x06')
	assert.equal(await received(), '\x02CUT;')
	socket.write('\x02ERR')
	socket.write(':4;')
	assert.match(await refused.promise, /refused CUT: no effect/)
})

test('numbers saved as text are converted', () => {
	const action = (value) => ({ actionId: 'dsk_keylevel', options: { level: { isExpression: false, value } } })
	const { updatedActions } = UpgradeScripts[0]({ currentConfig: {} }, { actions: [action('-80'), action('')] })
	assert.deepEqual(updatedActions, [action(-80)])
})
