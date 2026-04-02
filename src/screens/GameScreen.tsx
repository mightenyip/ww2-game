import React, { useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import MapViewer from "../components/MapViewer";
import { GameState, HexCoord, hexToString, Season } from "../engine/types";
import { createInitial1939Game } from "../data/scenarios";

const SEASON_LABELS: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  fall: "Fall",
  winter: "Winter",
};

export default function GameScreen() {
  const [game, setGame] = useState<GameState>(createInitial1939Game);
  const [showGrid, setShowGrid] = useState(false);

  const handleHexSelect = useCallback(
    (hex: HexCoord) => {
      setGame((prev) => ({ ...prev, selectedHex: hex }));
    },
    []
  );

  const { turn, nations } = game;

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.turnInfo}>
          <Text style={styles.turnText}>
            {SEASON_LABELS[turn.season]} {turn.year}
          </Text>
          <Text style={styles.phaseText}>
            {turn.activeSide === "axis" ? "AXIS" : "ALLIED"} —{" "}
            {turn.phase.replace(/_/g, " ").toUpperCase()}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.brpBar}
          contentContainerStyle={styles.brpBarContent}
        >
          {Object.entries(nations).map(([name, state]) => (
            <View
              key={name}
              style={[
                styles.brpChip,
                { borderColor: BRP_COLORS[name] ?? "#666" },
                !state.isAtWar && styles.brpChipNeutral,
              ]}
            >
              <Text style={styles.brpNation}>
                {name.substring(0, 3).toUpperCase()}
              </Text>
              <Text style={styles.brpValue}>{state.brpCurrent}</Text>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity
          style={styles.gridToggle}
          onPress={() => setShowGrid((v) => !v)}
        >
          <Text style={styles.gridToggleText}>
            {showGrid ? "GRID" : "grid"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Map */}
      <MapViewer
        units={game.units}
        selectedHex={game.selectedHex}
        onHexSelect={handleHexSelect}
        showGrid={showGrid}
      />

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <Text style={styles.hintText}>
          Pinch to zoom • Tap hexes to select • Pan to scroll
        </Text>
      </View>
    </View>
  );
}

const BRP_COLORS: Record<string, string> = {
  germany: "#888",
  italy: "#4a6fa5",
  britain: "#1b3a6b",
  france: "#6baed6",
  ussr: "#c0392b",
  usa: "#4a7c59",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1117",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#161b22",
    borderBottomWidth: 1,
    borderBottomColor: "#30363d",
  },
  turnInfo: {
    marginRight: 16,
  },
  turnText: {
    color: "#ffd700",
    fontSize: 16,
    fontWeight: "bold",
  },
  phaseText: {
    color: "#8b949e",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  brpBar: {
    flex: 1,
  },
  brpBarContent: {
    gap: 6,
    alignItems: "center",
  },
  brpChip: {
    borderWidth: 1.5,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  brpChipNeutral: {
    opacity: 0.45,
  },
  brpNation: {
    color: "#8b949e",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  brpValue: {
    color: "#e6edf3",
    fontSize: 14,
    fontWeight: "bold",
    fontFamily: "monospace",
  },
  gridToggle: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#21262d",
    borderWidth: 1,
    borderColor: "#30363d",
  },
  gridToggleText: {
    color: "#8b949e",
    fontSize: 11,
    fontFamily: "monospace",
  },
  bottomBar: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: "#161b22",
    borderTopWidth: 1,
    borderTopColor: "#30363d",
    alignItems: "center",
  },
  hintText: {
    color: "#484f58",
    fontSize: 10,
  },
});
