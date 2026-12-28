/*
 * 宝可梦点击 (PokéClicker) v0.10.26 - 狩猎地带全自动探索模块
 * 支持：
 *   - BFS 自动寻路（绝不撞墙卡死）：闪光 > 未捕捉 > 道具 > 普通可见宝可梦（抓全部模式）> 草丛/水面巡逻
 *   - 三种捕捉策略：仅抓未捕捉/闪光（默认）、抓全部、仅抓闪光
 *   - 可选「自动续票」（精灵球用完时自动扣除任务点数续费继续）
 *   - 可选「跳过改丢石头」（遇已捕捉且非闪光宝可梦时零球耗丢石头刷 +10 经验，默认开启）
 *   - 任意模式下均不会对闪光宝可梦逃跑
 */
(() => {
    'use strict';

    const PREF_KEY = 'pch_safari_auto_prefs';
    const DIRS = [
        ['up', 0, -1],
        ['down', 0, 1],
        ['left', -1, 0],
        ['right', 1, 0],
    ];

    function loadPrefs() {
        try {
            const raw = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
            return {
                mode: ['uncaught', 'all', 'shinyOnly'].includes(raw.mode) ? raw.mode : 'uncaught',
                autoReenter: !!raw.autoReenter,
                throwRockOnSkip: raw.throwRockOnSkip !== undefined ? !!raw.throwRockOnSkip : true,
            };
        } catch (_) {
            return { mode: 'uncaught', autoReenter: false, throwRockOnSkip: true };
        }
    }

    function savePrefs(mode, autoReenter, throwRockOnSkip) {
        try {
            localStorage.setItem(PREF_KEY, JSON.stringify({ mode, autoReenter, throwRockOnSkip }));
        } catch (_) {}
    }

    const prefs = loadPrefs();

    const SafariAuto = {
        enabled: ko.observable(false),
        mode: ko.observable(prefs.mode), // 'uncaught' | 'all' | 'shinyOnly'
        autoReenter: ko.observable(prefs.autoReenter),
        throwRockOnSkip: ko.observable(prefs.throwRockOnSkip),
        statusText: ko.observable('待机'),
        _timer: null,
        _lastPatrolKey: '',
        _reentering: false,
        _hooked: false,

        toggle() {
            const next = !this.enabled();
            if (next) {
                if (typeof Safari !== 'undefined' && !Safari.inProgress()) {
                    if (this.autoReenter()) {
                        if (Safari.canPay()) {
                            Safari.payEntranceFee();
                        } else {
                            this.stop();
                            const need = Safari.cost().amount;
                            this.statusText(`任务点数不足（需 ${need}）`);
                            if (typeof Notifier !== 'undefined') {
                                Notifier.notify({
                                    title: '狩猎地带',
                                    message: `任务点数不足（本地区入场需 ${need} 任务点数），自动探索未启动。`,
                                    type: NotificationConstants.NotificationOption.warning,
                                });
                            }
                            return;
                        }
                    } else {
                        this.stop();
                        this.statusText('请先支付入场费或勾选自动续票');
                        if (typeof Notifier !== 'undefined') {
                            Notifier.notify({
                                title: '狩猎地带',
                                message: '请先点击「支付入场费」进入，或勾选「自动续票」后再开启自动探索。',
                                type: NotificationConstants.NotificationOption.warning,
                            });
                        }
                        return;
                    }
                }
                this.enabled(true);
                this.statusText('已启动');
                this.startLoop();
            } else {
                this.stop();
            }
        },

        stop() {
            if (this.enabled()) {
                this.enabled(false);
            }
            this.stopLoop();
            this.statusText('待机');
            if (typeof Safari !== 'undefined') {
                Safari.walking = false;
                Safari.queue = [];
            }
        },

        startLoop() {
            if (this._timer) return;
            this._timer = setInterval(() => this.tick(), 120);
        },

        stopLoop() {
            if (this._timer) {
                clearInterval(this._timer);
                this._timer = null;
            }
        },

        findFirstStepBFS(startX, startY, isGoal) {
            if (!Safari.isInMap(startX, startY)) return null;
            const visited = new Set([`${startX},${startY}`]);
            const queue = [];
            for (const [dir, dx, dy] of DIRS) {
                const nx = startX + dx;
                const ny = startY + dy;
                if (!Safari.canMove(nx, ny)) continue;
                const key = `${nx},${ny}`;
                if (visited.has(key)) continue;
                if (isGoal(nx, ny)) return dir;
                visited.add(key);
                queue.push([nx, ny, dir]);
            }
            while (queue.length > 0) {
                const [cx, cy, firstDir] = queue.shift();
                for (const [, dx, dy] of DIRS) {
                    const nx = cx + dx;
                    const ny = cy + dy;
                    if (!Safari.canMove(nx, ny)) continue;
                    const key = `${nx},${ny}`;
                    if (visited.has(key)) continue;
                    if (isGoal(nx, ny)) return firstDir;
                    visited.add(key);
                    queue.push([nx, ny, firstDir]);
                }
            }
            return null;
        },

        isEncounterTile(x, y) {
            const tile = Safari.grid[y]?.[x];
            if (tile === undefined) return false;
            return tile === GameConstants.SafariTile.grass || GameConstants.SAFARI_WATER_BLOCKS.includes(tile);
        },

        chooseNextDirection() {
            const px = Safari.playerXY.x;
            const py = Safari.playerXY.y;
            const mode = this.mode();
            const mons = typeof Safari.pokemonGrid === 'function' ? Safari.pokemonGrid() : [];
            const items = typeof Safari.itemGrid === 'function' ? Safari.itemGrid() : [];

            const tryTargets = (targets, label) => {
                if (!targets.length) return null;
                const targetSet = new Set(targets.map((t) => `${t.x},${t.y}`));
                const dir = this.findFirstStepBFS(px, py, (x, y) => targetSet.has(`${x},${y}`));
                if (dir) {
                    this.statusText(label);
                    return dir;
                }
                return null;
            };

            // 优先级 1：可见闪光宝可梦
            const shinyMons = mons.filter((p) => p && p.shiny);
            let dir = tryTargets(shinyMons, '前往闪光宝可梦');
            if (dir) return dir;

            // 优先级 2：可见未捕捉宝可梦
            if (mode === 'uncaught' || mode === 'all') {
                const uncaughtMons = mons.filter((p) => p && !App.game.party.alreadyCaughtPokemon(p.id));
                dir = tryTargets(uncaughtMons, '前往未捕捉宝可梦');
                if (dir) return dir;
            }

            // 优先级 3：可见道具
            dir = tryTargets(items, '拾取道具');
            if (dir) return dir;

            // 优先级 4：抓全部模式下前往任意可见宝可梦
            if (mode === 'all') {
                dir = tryTargets(mons, '前往宝可梦');
                if (dir) return dir;
            }

            // 优先级 5：草丛/水面巡逻（优先走相邻但不是上一步格子的遭遇格，避免原地晃荡）
            const curKey = `${px},${py}`;
            const adj = [];
            for (const [d, dx, dy] of DIRS) {
                const nx = px + dx;
                const ny = py + dy;
                if (Safari.canMove(nx, ny) && this.isEncounterTile(nx, ny)) {
                    adj.push([d, `${nx},${ny}`]);
                }
            }
            if (adj.length > 0) {
                const fresh = adj.filter(([, k]) => k !== this._lastPatrolKey);
                const pick = (fresh.length ? fresh : adj)[Math.floor(Math.random() * (fresh.length ? fresh.length : adj.length))];
                this._lastPatrolKey = curKey;
                this.statusText('草丛巡逻');
                return pick[0];
            }

            // 若当前不在遭遇格旁，用 BFS 走向最近的草丛/水面格
            dir = this.findFirstStepBFS(px, py, (x, y) => this.isEncounterTile(x, y));
            if (dir) {
                this._lastPatrolKey = curKey;
                this.statusText('前往草丛');
                return dir;
            }

            // 兜底：任意可走相邻格
            const any = DIRS.filter(([, dx, dy]) => Safari.canMove(px + dx, py + dy));
            if (any.length > 0) {
                const pick = any[Math.floor(Math.random() * any.length)];
                this.statusText('自由探索');
                return pick[0];
            }
            this.statusText('无可走路径');
            return null;
        },

        shouldCatch(enemy) {
            if (!enemy) return false;
            if (enemy.shiny) return true; // 任何模式下都不会对闪光逃跑
            const mode = this.mode();
            if (mode === 'shinyOnly') return false;
            if (mode === 'all') return true;
            return !App.game.party.alreadyCaughtPokemon(enemy.id);
        },

        tick() {
            if (!this.enabled() || this._reentering) return;
            if (typeof Safari === 'undefined' || typeof SafariBattle === 'undefined') return;
            const modalEl = document.getElementById('safariModal');
            const modalOpen = modalEl && (modalEl.classList.contains('show') || getComputedStyle(modalEl).display !== 'none');
            if (!modalOpen) {
                this.stop();
                return;
            }

            if (Safari.inBattle()) {
                if (SafariBattle.busy() || !SafariBattle.enemy) return;
                if (this.shouldCatch(SafariBattle.enemy)) {
                    this.statusText(SafariBattle.enemy.shiny ? '捕捉闪光中！' : '捕捉中');
                    SafariBattle.throwBall();
                } else if (this.throwRockOnSkip() && typeof SafariBattle.throwRock === 'function') {
                    this.statusText('丢石头刷经验');
                    SafariBattle.throwRock();
                } else {
                    this.statusText('跳过已捕捉');
                    SafariBattle.run();
                }
                return;
            }

            if (!Safari.inProgress()) {
                if (this.autoReenter() && Safari.canPay()) {
                    this.statusText('自动续票中');
                    Safari.payEntranceFee();
                } else {
                    const lowQp = this.autoReenter() && !Safari.canPay();
                    const need = Safari.cost().amount;
                    this.stop();
                    if (lowQp) {
                        this.statusText(`任务点数不足（需 ${need}）`);
                        if (typeof Notifier !== 'undefined') {
                            Notifier.notify({
                                title: '狩猎地带',
                                message: `任务点数不足（本地区入场需 ${need} 任务点数），自动探索已停止。`,
                                type: NotificationConstants.NotificationOption.warning,
                            });
                        }
                    } else {
                        this.statusText('本局已结束');
                    }
                }
                return;
            }

            if (Safari.isMoving) return;
            const dir = this.chooseNextDirection();
            if (!dir) return;
            Safari.walking = false;
            Safari.queue = [];
            Safari.step(dir);
        },

        hookGame() {
            if (this._hooked) return;
            if (typeof SafariBattle === 'undefined' || typeof SafariBattle.gameOver !== 'function') return;
            this._hooked = true;

            const origGameOver = SafariBattle.gameOver.bind(SafariBattle);
            SafariBattle.gameOver = () => {
                if (!this.enabled() || !this.autoReenter()) {
                    if (this.enabled()) {
                        this.stop();
                    }
                    return origGameOver();
                }
                if (!Safari.canPay()) {
                    this.stop();
                    if (typeof Notifier !== 'undefined') {
                        Notifier.notify({
                            title: '狩猎地带',
                            message: '任务点数不足，自动探索已停止。',
                            type: NotificationConstants.NotificationOption.warning,
                        });
                    }
                    return origGameOver();
                }
                this._reentering = true;
                this.statusText('精灵球耗尽，自动续票…');
                SafariBattle.text('精灵球已用完，正在自动续票……');
                SafariBattle.delay(SafariBattle.Speed.gameOver).then(() => {
                    $('#safariBattleModal').one('hidden.bs.modal', () => {
                        Safari.inBattle(false);
                        SafariBattle.busy(false);
                        Safari.inProgress(false);
                        Safari.isMoving = false;
                        Safari.walking = false;
                        Safari.queue = [];
                        if (this.enabled() && this.autoReenter() && Safari.canPay()) {
                            Safari.payEntranceFee();
                            this.statusText('已续票，继续探索');
                        }
                        this._reentering = false;
                    }).modal('hide');
                });
            };

            if (typeof $ !== 'undefined') {
                $('#safariModal').on('hide.bs.modal', (e) => {
                    if (e && e.target !== e.currentTarget) return;
                    if (!this._reentering) {
                        this.stop();
                    }
                });
            }
        },
    };

    SafariAuto.mode.subscribe((m) => savePrefs(m, SafariAuto.autoReenter(), SafariAuto.throwRockOnSkip()));
    SafariAuto.autoReenter.subscribe((v) => savePrefs(SafariAuto.mode(), v, SafariAuto.throwRockOnSkip()));
    SafariAuto.throwRockOnSkip.subscribe((v) => savePrefs(SafariAuto.mode(), SafariAuto.autoReenter(), v));

    window.SafariAuto = SafariAuto;
    SafariAuto.hookGame();
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => SafariAuto.hookGame(), { once: true });
        }
    }
})();
