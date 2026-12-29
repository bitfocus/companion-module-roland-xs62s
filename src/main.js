import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { Switcher } from './switcher.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class Xs62sInstance extends InstanceBase {
	/** @type {Switcher | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Switcher(
			{ host: config.host },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
