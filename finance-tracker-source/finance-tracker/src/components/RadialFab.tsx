import React, { useMemo, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'

export type RadialFabAction = {
  key: string
  label: string
  onPress: () => void
}

export default function RadialFab({
  actions,
  size = 56,
  radius = 110,
}: {
  actions: RadialFabAction[]
  size?: number
  radius?: number
}) {
  const [open, setOpen] = useState(false)
  const progress = useRef(new Animated.Value(0)).current

  const icon = useMemo(() => (open ? '×' : '+'), [open])

  const toggle = () => {
    const next = !open
    setOpen(next)
    Animated.spring(progress, {
      toValue: next ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 90,
    }).start()
  }

  const close = () => {
    if (!open) return
    setOpen(false)
    Animated.spring(progress, { toValue: 0, useNativeDriver: true, friction: 7, tension: 90 }).start()
  }

  const count = Math.min(actions.length, 8)
  const angleSpan = Math.PI / 2

  return (
    <View pointerEvents="box-none" style={styles.root}>
      {open ? <Pressable style={styles.backdrop} onPress={close} /> : null}

      <View pointerEvents="box-none" style={styles.actionsWrap}>
        {actions.slice(0, count).map((a, idx) => {
          const t = count === 1 ? 1 : idx / (count - 1)
          const angle = Math.PI + t * angleSpan
          const x = Math.cos(angle) * radius
          const y = Math.sin(angle) * radius

          const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, x] })
          const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, y] })
          const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] })
          const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] })

          return (
            <Animated.View
              key={a.key}
              style={[
                styles.action,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  opacity,
                  transform: [{ translateX }, { translateY }, { scale }],
                },
              ]}
              pointerEvents={open ? 'auto' : 'none'}
            >
              <Pressable
                style={[styles.actionBtn, { borderRadius: size / 2 }]}
                onPress={() => {
                  close()
                  a.onPress()
                }}
              >
                <Text style={styles.actionLabel} numberOfLines={2}>
                  {a.label}
                </Text>
              </Pressable>
            </Animated.View>
          )
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add"
          onPress={toggle}
          style={[styles.fab, { width: size, height: size, borderRadius: size / 2 }]}
        >
          <Text style={styles.fabIcon}>{icon}</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  actionsWrap: {
    position: 'absolute',
    right: 18,
    bottom: 26,
    width: 1,
    height: 1,
  },
  fab: {
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabIcon: {
    color: '#ffffff',
    fontSize: 32,
    lineHeight: 34,
    marginTop: -2,
  },
  action: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: '#111827',
    overflow: 'hidden',
  },
  actionBtn: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: '#ffffff',
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '600',
  },
})

