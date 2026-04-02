import React, { useCallback, useState } from "react";
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  Text,
  LayoutChangeEvent,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
  withSpring,
} from "react-native-reanimated";
import Svg, { Polygon, Circle, Text as SvgText } from "react-native-svg";
import { HexCoord, HexGridConfig, hexToString, Unit } from "../engine/types";
import {
  hexToPixel,
  pixelToHex,
  hexPolygonPoints,
  hexNeighbors,
  isValidHex,
} from "../engine/hex";

const MAP_IMAGE = require("../../assets/maps/europe-blank.png");

const MAP_WIDTH = 1024;
const MAP_HEIGHT = 717;

const DEFAULT_CONFIG: HexGridConfig = {
  hexSize: 11.5,
  originX: 20,
  originY: 5,
};

interface MapViewerProps {
  units: Unit[];
  selectedHex: HexCoord | null;
  onHexSelect: (hex: HexCoord) => void;
  gridConfig?: HexGridConfig;
  showGrid?: boolean;
}

export default function MapViewer({
  units,
  selectedHex,
  onHexSelect,
  gridConfig = DEFAULT_CONFIG,
  showGrid = false,
}: MapViewerProps) {
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  // Fit the map to the container width initially
  const baseScale = containerSize.width > 0 ? containerSize.width / MAP_WIDTH : 1;

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const handleHexTap = useCallback(
    (hex: HexCoord) => {
      if (isValidHex(hex)) {
        onHexSelect(hex);
      }
    },
    [onHexSelect]
  );

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.max(0.5, Math.min(8, savedScale.value * e.scale));
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
      } else {
        savedScale.value = scale.value;
      }
    });

  const panGesture = Gesture.Pan()
    .minPointers(1)
    .maxPointers(2)
    .onUpdate((e) => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const tapGesture = Gesture.Tap().onEnd((e) => {
    const effectiveScale = baseScale * scale.value;
    const mapX = (e.x - translateX.value) / effectiveScale;
    const mapY = (e.y - translateY.value) / effectiveScale;
    const hex = pixelToHex(mapX, mapY, gridConfig);
    runOnJS(handleHexTap)(hex);
  });

  const composedGesture = Gesture.Simultaneous(
    pinchGesture,
    panGesture,
    tapGesture
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: baseScale * scale.value },
    ],
    transformOrigin: "top left",
  }));

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setContainerSize({ width, height });
  }, []);

  const unitsByHex = new Map<string, Unit[]>();
  for (const unit of units) {
    const key = `${unit.hex.row},${unit.hex.col}`;
    if (!unitsByHex.has(key)) unitsByHex.set(key, []);
    unitsByHex.get(key)!.push(unit);
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.mapContainer} onLayout={onLayout}>
        <GestureDetector gesture={composedGesture}>
          <Animated.View style={[styles.mapContent, animatedStyle]}>
            <Image
              source={MAP_IMAGE}
              style={styles.mapImage}
              resizeMode="contain"
            />

            <Svg
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              style={StyleSheet.absoluteFill}
            >
              {/* Debug grid overlay */}
              {showGrid &&
                Array.from({ length: 40 }, (_, row) =>
                  Array.from({ length: 55 }, (_, colIdx) => {
                    const col = colIdx + 1;
                    const hex: HexCoord = { row, col };
                    if (!isValidHex(hex)) return null;
                    return (
                      <Polygon
                        key={`grid-${row}-${col}`}
                        points={hexPolygonPoints(hex, gridConfig)}
                        fill="none"
                        stroke="rgba(255,255,0,0.15)"
                        strokeWidth={0.5}
                      />
                    );
                  })
                )}

              {/* Selected hex highlight */}
              {selectedHex && isValidHex(selectedHex) && (
                <>
                  <Polygon
                    points={hexPolygonPoints(selectedHex, gridConfig)}
                    fill="rgba(255, 215, 0, 0.35)"
                    stroke="rgba(255, 215, 0, 0.9)"
                    strokeWidth={1.5}
                  />
                  {/* Highlight neighbors */}
                  {hexNeighbors(selectedHex)
                    .filter(isValidHex)
                    .map((n) => (
                      <Polygon
                        key={`nb-${n.row}-${n.col}`}
                        points={hexPolygonPoints(n, gridConfig)}
                        fill="rgba(255, 255, 255, 0.08)"
                        stroke="rgba(255, 255, 255, 0.2)"
                        strokeWidth={0.5}
                      />
                    ))}
                </>
              )}

              {/* Unit counters */}
              {Array.from(unitsByHex.entries()).map(([key, hexUnits]) => {
                const first = hexUnits[0];
                const center = hexToPixel(first.hex, gridConfig);
                const counterSize = gridConfig.hexSize * 0.85;
                const nationColor =
                  UNIT_COLORS[first.nation as string] ?? "#888";

                return (
                  <React.Fragment key={`unit-${key}`}>
                    {/* Counter background */}
                    <Polygon
                      points={unitCounterPoints(
                        center.x,
                        center.y,
                        counterSize
                      )}
                      fill={nationColor}
                      stroke="white"
                      strokeWidth={0.5}
                    />
                    {/* Combat factor */}
                    <SvgText
                      x={center.x - counterSize * 0.3}
                      y={center.y + 1.5}
                      fontSize={counterSize * 0.7}
                      fill="white"
                      fontWeight="bold"
                    >
                      {first.combat}
                    </SvgText>
                    {/* Movement factor */}
                    <SvgText
                      x={center.x + counterSize * 0.1}
                      y={center.y + 1.5}
                      fontSize={counterSize * 0.55}
                      fill="rgba(255,255,255,0.7)"
                    >
                      -{first.movement}
                    </SvgText>
                    {/* Stack indicator */}
                    {hexUnits.length > 1 && (
                      <Circle
                        cx={center.x + counterSize * 0.5}
                        cy={center.y - counterSize * 0.4}
                        r={2.5}
                        fill="yellow"
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </Svg>
          </Animated.View>
        </GestureDetector>

        {/* Hex info overlay */}
        {selectedHex && (
          <View style={styles.hexInfo}>
            <Text style={styles.hexInfoText}>
              {hexToString(selectedHex)}
            </Text>
            {unitsByHex.has(`${selectedHex.row},${selectedHex.col}`) && (
              <Text style={styles.hexInfoUnits}>
                {unitsByHex
                  .get(`${selectedHex.row},${selectedHex.col}`)!
                  .map((u) => `${u.label ?? u.type} (${u.combat}-${u.movement})`)
                  .join(", ")}
              </Text>
            )}
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
}

function unitCounterPoints(cx: number, cy: number, size: number): string {
  const half = size * 0.5;
  return [
    `${cx - half},${cy - half}`,
    `${cx + half},${cy - half}`,
    `${cx + half},${cy + half}`,
    `${cx - half},${cy + half}`,
  ].join(" ");
}

const UNIT_COLORS: Record<string, string> = {
  germany: "#1a1a1a",
  italy: "#4a6fa5",
  britain: "#1b3a6b",
  france: "#6baed6",
  ussr: "#c0392b",
  usa: "#4a7c59",
  poland: "#7d5a3c",
  neutral: "#8b8b6b",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1117",
  },
  mapContainer: {
    flex: 1,
    overflow: "hidden",
  },
  mapContent: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
  },
  mapImage: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
  },
  hexInfo: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.5)",
  },
  hexInfoText: {
    color: "#ffd700",
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "monospace",
  },
  hexInfoUnits: {
    color: "#ccc",
    fontSize: 12,
    marginTop: 2,
  },
});
