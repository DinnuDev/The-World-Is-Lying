// Dialogue runner: walks a node graph, evaluates conditions, applies choice
// consequences and hands presentation to the DialogueUI.
import { audio } from '../audio/audio.js';

export const SPEAKERS = {
  ellis: { name: 'Ellis', pitch: 1.0 },
  thought: { name: 'Ellis', pitch: 0, aside: 'thinking' },
  rafael: { name: 'Rafael', pitch: 0.8 },
  tilly: { name: 'Tilly', pitch: 1.7 },
  tv: { name: 'Merrow Local — Weather', pitch: 1.3, aside: 'on the television' },
  phone: { name: 'Telephone', pitch: 1.1, aside: 'a recorded voice' },
  pereira: { name: 'Mrs. Pereira', pitch: 1.2 },
  tamsin: { name: 'Tamsin', pitch: 1.05 },
  oswin: { name: 'Oswin', pitch: 0.9 },
  baker: { name: 'The baker', pitch: 1.0 },
  lorna: { name: 'Mum', pitch: 1.15, aside: 'on the answering machine' },
  machine: { name: 'Answering machine', pitch: 0.7 },
  system: { name: '', pitch: 0 },
  unknown: { name: '???', pitch: 1.1 },
};

export class DialogueSystem {
  constructor(game) { this.game = game; this.active = false; }

  async play(id) {
    const g = this.game;
    const conv = g.content.dialogues[id];
    if (!conv) { console.warn('[dialogue] missing', id); return; }
    this.active = true;
    g.setBusy(true);
    const ui = g.ui.dialogue;
    ui.open();
    try {
      let nodeId = conv.start || Object.keys(conv.nodes)[0];
      let guard = 0;
      while (nodeId && guard++ < 400) {
        const node = conv.nodes[nodeId];
        if (!node) { console.warn('[dialogue] missing node', id, nodeId); break; }
        if (node.branch) { nodeId = (node.branch.find((b) => b.if === undefined || g.script.cond(b.if)) || {}).to; continue; }
        if (node.do) await g.script.run(node.do);
        if (node.text) {
          const sp = SPEAKERS[node.who] || { name: node.who, pitch: 1 };
          const text = typeof node.text === 'function' ? node.text(g.state) : node.text;
          if (sp.pitch) audio.voice(sp.pitch, text.length);
          const choices = (node.choices || []).filter((ch) => ch.if === undefined || g.script.cond(ch.if));
          const pick = await ui.show({ speaker: sp.name, aside: node.aside || sp.aside, who: node.who, text, choices });
          if (choices.length) {
            const ch = choices[pick];
            if (ch.do) await g.script.run(ch.do);
            if (ch.tone) g.state.flags[`tone.${ch.tone}`] = (g.state.flags[`tone.${ch.tone}`] || 0) + 1;
            nodeId = ch.to;
            continue;
          }
        }
        if (node.after) await g.script.run(node.after);
        nodeId = node.next;
      }
    } finally {
      ui.close();
      this.active = false;
      g.setBusy(false);
      g.state.flags[`seen.${id}`] = true;
    }
  }
}
