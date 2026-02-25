import { useEffect, useRef } from 'react'

import Phaser from 'phaser'

import { GameScene, type DungeonData } from 'src/game/phaser/GameScene'
import type { PlayerTokenData } from 'src/game/phaser/PlayerToken'

interface GameCanvasProps {
  dungeon?: DungeonData | null
  players?: PlayerTokenData[]
  activePlayerId?: string | null
  onReady?: (scene: GameScene) => void
}

const GameCanvas = ({
  dungeon,
  players,
  activePlayerId,
  onReady,
}: GameCanvasProps) => {
  const mountRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const sceneRef = useRef<GameScene | null>(null)

  useEffect(() => {
    if (!mountRef.current) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: mountRef.current,
      backgroundColor: '#16131d',
      width: mountRef.current.clientWidth || 600,
      height: mountRef.current.clientHeight || 460,
      scene: [GameScene],
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    })

    gameRef.current = game

    game.events.on('ready', () => {
      const scene = game.scene.getScene('GameScene') as GameScene
      sceneRef.current = scene
      onReady?.(scene)
    })

    return () => {
      sceneRef.current = null
      gameRef.current = null
      game.destroy(true)
    }
    // only mount/unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene || !dungeon) return

    const waitForCreate = () => {
      if (scene.scene.isActive()) {
        scene.loadDungeon(dungeon)
      } else {
        setTimeout(waitForCreate, 100)
      }
    }
    waitForCreate()
  }, [dungeon])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene || !players) return

    for (const player of players) {
      if (player.gridX != null && player.gridY != null) {
        scene.addPlayerToken(player)
      }
    }
    if (activePlayerId) {
      scene.setActivePlayer(activePlayerId)
    }
  }, [players, activePlayerId])

  return (
    <div
      aria-label="Isometric gameplay canvas"
      ref={mountRef}
      className="h-full w-full"
    />
  )
}

export default GameCanvas
