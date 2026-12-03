let audio: AudioContext | null = null

export function playClick() {
  const context = audio ?? new AudioContext()
  audio = context
  void context.resume()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.value = 1200
  oscillator.type = 'square'
  gain.gain.setValueAtTime(0.0001, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.15, context.currentTime + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.04)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + 0.05)
}
