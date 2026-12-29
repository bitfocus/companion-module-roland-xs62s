const NUMBERS = {
	set_transition_time: ['transitiontime'],
	pinp_position: ['horizontal', 'vertical'],
	split_position: ['value1', 'value2'],
	dsk_keylevel: ['level'],
	dsk_keygain: ['level'],
	adjust_inputaudio_pgm: ['value'],
	adjust_inputaudio_pvw: ['value'],
	adjust_outputaudio_master: ['value'],
	adjust_outputaudio_pvw: ['value'],
	adjust_outputaudio_aux: ['value'],
	adjust_inputaudio_delay: ['value'],
}

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: numbers were text
	(_context, { actions }) => {
		const updatedActions = actions.filter(({ actionId, options }) => {
			let changed = false
			for (const id of NUMBERS[actionId] ?? []) {
				const option = options[id]
				if (typeof option?.value !== 'string' || option.isExpression || !/^\s*-?\d+\s*$/.test(option.value)) continue
				option.value = Number(option.value)
				changed = true
			}
			return changed
		})
		return { updatedConfig: null, updatedActions, updatedFeedbacks: [] }
	},
]
