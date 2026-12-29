import { InstanceStatus, TCPHelper } from '@companion-module/base'

const PORT = 8023
const ANSWER_TIMEOUT = 1000

const STX = '\x02'
const ACK = '\x06'

const ERRORS = { 0: 'syntax error', 4: 'no effect in this mode or because of another setting', 5: 'out of range' }

export class Switcher {
	#tcp
	#events
	#received = ''
	#queue = []
	#current
	#timer

	/**
	 * @param {{ host: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the switcher')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, PORT)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => {
			this.#reset()
			events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		this.#tcp.on('end', () => this.#reset())
		this.#tcp.on('connect', () => this.#reset())
		this.#tcp.on('data', (data) => this.#receive(data.toString('latin1')))
	}

	destroy() {
		this.#reset()
		this.#tcp?.destroy()
	}

	/** The switcher wants each command answered before the next one is sent */
	send(command) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', `Not connected, so this was not sent: ${command}`)
			return
		}
		this.#queue.push(command)
		this.#sendNext()
	}

	#sendNext() {
		if (this.#current || !this.#queue.length) return
		this.#current = this.#queue.shift()
		this.#timer = setTimeout(() => {
			this.#events.onLog('debug', `No answer to ${this.#current}`)
			this.#answered()
		}, ANSWER_TIMEOUT)
		this.#tcp
			.sendAsync(`${STX}${this.#current};`)
			.catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#answered() {
		clearTimeout(this.#timer)
		this.#current = undefined
		this.#sendNext()
	}

	#receive(text) {
		this.#received += text
		const message = /\x06|([A-Z]{3})(?::([^;]*))?;/g
		let end = 0
		for (let match; (match = message.exec(this.#received)); end = message.lastIndex) {
			const [all, command, value] = match
			if (command === 'ERR')
				this.#events.onLog('warn', `The switcher refused ${this.#current ?? 'a command'}: ${ERRORS[value] ?? value}`)
			if (all === ACK || command === 'ERR') this.#answered()
		}
		this.#received = this.#received.slice(end)
	}

	#reset() {
		clearTimeout(this.#timer)
		this.#current = undefined
		this.#queue = []
		this.#received = ''
	}
}
