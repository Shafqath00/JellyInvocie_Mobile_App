import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import ColorPicker, {
  Panel1,
  HueSlider,
  OpacitySlider,
  Swatches,
  Preview,
} from 'reanimated-color-picker';

// Preset colors
const PRESET_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A'];

export default function ColorPickerScreen() {
  const [selectedColor, setSelectedColor] = useState('#FF6B6B');
  const [showColorPicker, setShowColorPicker] = useState(false);

  const onSelectColor = ({ hex }: any) => {
    setSelectedColor(hex);
  };

  const handleColorComplete = () => {
    setShowColorPicker(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose a Color</Text>

      {/* Display 4 Preset Colors */}
      <View style={styles.presetContainer}>
        {PRESET_COLORS.map((color, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.colorBox,
              { backgroundColor: color },
              selectedColor === color && styles.selectedBox,
            ]}
            onPress={() => setSelectedColor(color)}
          >
            {selectedColor === color && (
              <View style={styles.checkmark}>
                <Text style={styles.checkmarkText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Custom Color Button */}
      <TouchableOpacity
        style={styles.customButton}
        onPress={() => setShowColorPicker(true)}
      >
        <Text style={styles.customButtonText}>Choose Custom Color</Text>
      </TouchableOpacity>

      {/* Selected Color Display */}
      <View style={styles.selectedColorContainer}>
        <Text style={styles.label}>Selected Color:</Text>
        <View style={styles.colorPreview}>
          <View
            style={[
              styles.colorPreviewBox,
              { backgroundColor: selectedColor },
            ]}
          />
          <Text style={styles.hexText}>{selectedColor.toUpperCase()}</Text>
        </View>
      </View>

      {/* Color Picker Modal */}
      <Modal
        visible={showColorPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowColorPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Custom Color Picker</Text>

            <ColorPicker
              style={styles.colorPicker}
              value={selectedColor}
              onComplete={onSelectColor}
              sliderThickness={25}
              thumbSize={30}
              thumbShape="circle"
            >
              <Preview
                style={styles.preview}
                colorFormat="hex"
                hideInitialColor
              />

              <Panel1 style={styles.panel} />

              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>Hue</Text>
                <HueSlider style={styles.slider} />
              </View>

              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>Opacity</Text>
                <OpacitySlider style={styles.slider} />
              </View>

              <Swatches
                style={styles.swatches}
                swatchStyle={styles.swatchStyle}
                colors={[
                  '#FF6B6B',
                  '#4ECDC4',
                  '#45B7D1',
                  '#FFA07A',
                  '#96CEB4',
                  '#FFEAA7',
                  '#DFE6E9',
                  '#74B9FF',
                  '#A29BFE',
                  '#FD79A8',
                  '#FDCB6E',
                  '#6C5CE7',
                ]}
              />
            </ColorPicker>

            {/* Modal Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowColorPicker(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.doneButton]}
                onPress={handleColorComplete}
              >
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 30,
  },
  presetContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    maxWidth: 400,
    marginBottom: 30,
  },
  colorBox: {
    width: 70,
    height: 70,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBox: {
    borderColor: '#2C3E50',
    borderWidth: 4,
  },
  checkmark: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  customButton: {
    backgroundColor: '#3498DB',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 6,
    marginBottom: 30,
  },
  customButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  selectedColorContainer: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  label: {
    fontSize: 16,
    color: '#7F8C8D',
    marginBottom: 15,
    fontWeight: '500',
  },
  colorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  colorPreviewBox: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  hexText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2C3E50',
    fontFamily: 'monospace',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 20,
    textAlign: 'center',
  },
  colorPicker: {
    width: '100%',
    justifyContent: 'center',
  },
  preview: {
    height: 60,
    borderRadius: 15,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  panel: {
    borderRadius: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sliderContainer: {
    marginBottom: 20,
  },
  sliderLabel: {
    fontSize: 16,
    color: '#2C3E50',
    marginBottom: 8,
    fontWeight: '600',
  },
  slider: {
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  swatches: {
    marginTop: 10,
    marginBottom: 20,
  },
  swatchStyle: {
    borderRadius: 10,
    margin: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ECF0F1',
  },
  cancelButtonText: {
    color: '#2C3E50',
    fontSize: 16,
    fontWeight: '600',
  },
  doneButton: {
    backgroundColor: '#27AE60',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});