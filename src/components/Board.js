// Tabuleiro 3x3 reutilizado nos modos single-player e multiplayer
import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { markColors } from '../config/theme';

const SIZE = Math.min(Dimensions.get('window').width - 48, 360);

export default function Board({ board, onPress, disabled, winLine }) {
  return (
    <View style={styles.board}>
      {board.map((value, i) => {
        const highlighted = winLine && winLine.includes(i);
        return (
          <TouchableOpacity
            key={i}
            style={[styles.cell, highlighted && styles.highlight]}
            onPress={() => onPress(i)}
            disabled={disabled || !!value}
            activeOpacity={0.6}
          >
            {value === 'X' && <MaterialCommunityIcons name="close" size={SIZE / 4} color={markColors.X} />}
            {value === 'O' && <MaterialCommunityIcons name="circle-outline" size={SIZE / 4.6} color={markColors.O} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: SIZE, height: SIZE, flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center',
    backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 4,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  cell: {
    width: SIZE / 3, height: SIZE / 3, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#E3E1F7',
  },
  highlight: { backgroundColor: '#FFF3C4' },
});
