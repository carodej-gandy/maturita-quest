// Dopaminový obchod: Streak Freeze, barevná témata a odznaky za Brain Coiny.
import { motion } from 'framer-motion';
import { Button, Screen } from '../components/ui';
import { badges, FREEZE_PRICE, MAX_FREEZES, themes } from '../data/rewards';
import { useGame } from '../store/game';

export function Shop() {
  const { progress, buy, buyFreeze, update } = useGame();
  const { coins, owned, freezes } = progress;

  return (
    <Screen
      title="Dopaminový obchod"
      hint="Brain Coiny dostáváš za správné odpovědi, mise, level-upy a achievementy."
      actions={<span className="card px-4 py-2 text-xl font-black">🪙 {coins}</span>}
    >
      <div className="card mb-6 flex flex-wrap items-center gap-4 p-5">
        <span className="text-5xl">❄️</span>
        <div className="flex-1">
          <h2 className="font-black">Zmrazení striku</h2>
          <p className="text-sm text-muted">Když vynecháš den (směna, dlouhá škola), zmrazení se samo použije a série přežije. Máš {freezes}/{MAX_FREEZES}.</p>
        </div>
        <Button variant="primary" onClick={buyFreeze} disabled={coins < FREEZE_PRICE || freezes >= MAX_FREEZES}>
          {freezes >= MAX_FREEZES ? 'Plný sklad' : `Koupit za ${FREEZE_PRICE} 🪙`}
        </Button>
      </div>

      <h2 className="label mb-3">Barevná témata</h2>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((theme) => {
          const has = theme.price === 0 || owned.includes(theme.id);
          const active = progress.theme === theme.id;
          return (
            <motion.div key={theme.id} className={`card p-4 ${active ? 'glow' : ''}`} whileHover={{ y: -3 }}>
              <div className="mb-3 flex h-16 items-center justify-center gap-2 rounded-xl" style={{ background: theme.swatch[0] }}>
                <span className="size-7 rounded-full" style={{ background: theme.swatch[1], boxShadow: `0 0 18px ${theme.swatch[1]}` }} />
                <span className="size-7 rounded-full" style={{ background: theme.swatch[2], boxShadow: `0 0 18px ${theme.swatch[2]}` }} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <strong>{theme.name}</strong>
                {has ? (
                  <Button variant={active ? 'good' : 'soft'} disabled={active} onClick={() => update((p) => ({ ...p, theme: theme.id }))}>
                    {active ? 'Aktivní' : 'Použít'}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    disabled={coins < theme.price}
                    onClick={() => {
                      if (buy(theme.id, theme.price)) update((p) => ({ ...p, theme: theme.id }));
                    }}
                  >
                    {theme.price} 🪙
                  </Button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <h2 className="label mb-3">Odznaky vedle jména levelu</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((badge) => {
          const has = owned.includes(badge.id);
          const active = progress.badge === badge.id;
          return (
            <div key={badge.id} className={`card flex items-center gap-3 p-4 ${active ? 'glow' : ''}`}>
              <span className={`text-4xl ${has ? '' : 'grayscale'}`}>{badge.icon}</span>
              <strong className="flex-1 leading-snug">{badge.name}</strong>
              {has ? (
                <Button variant={active ? 'good' : 'soft'} onClick={() => update((p) => ({ ...p, badge: active ? null : badge.id }))}>
                  {active ? 'Sundat' : 'Nasadit'}
                </Button>
              ) : (
                <Button variant="primary" disabled={coins < badge.price} onClick={() => buy(badge.id, badge.price)}>
                  {badge.price} 🪙
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Screen>
  );
}
