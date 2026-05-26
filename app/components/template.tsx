import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  ImageSourcePropType,
  Alert,
  StyleSheet,
  Dimensions,
  Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Templates } from "@/assets/img";
import { userData } from "../../service/api";

type TemplateItem = {
  id: string;
  name: string;
  preview: ImageSourcePropType;
  proOnly?: boolean;
};

const templates: TemplateItem[] = [
  { id: "template", name: "Classic", preview: Templates.invoiceTemplate1 },
  { id: "template-1", name: "Modern", preview: Templates.invoiceTemplate2, proOnly: true },
  { id: "template-2", name: "Minimal", preview: Templates.invoiceTemplate3, proOnly: true },
  { id: "template-3", name: "Professional", preview: Templates.invoiceTemplate4, proOnly: true },
];

type Props = {
  onSelect: (id: string) => void;
  initialSelectedId?: string;
  onUpgradePress?: () => void;
};

const { width } = Dimensions.get('window');

export default function TemplateSelector({ onSelect, initialSelectedId, onUpgradePress }: Props) {
  const defaultId = initialSelectedId ?? templates[0]?.id ?? null;
  const [selected, setSelected] = useState<string | null>(defaultId);
  const [modalImage, setModalImage] = useState<ImageSourcePropType | null>(null);
  const [isPro, setIsPro] = useState<boolean>(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await userData();
        if (response.user.subscription?.plan === "Pro") {
          setIsPro(true);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUser();
  }, []);

  const handleSelect = (template: TemplateItem) => {
    if (template.proOnly && !isPro) {
      setShowUpgradeModal(true);
      return;
    }
    setSelected(template.id);
    onSelect(template.id);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
        snapToInterval={160} // card width + margin
      >
        {templates.map((t) => {
          const isSelected = selected === t.id;
          const locked = t.proOnly && !isPro;

          return (
            <TouchableOpacity
              key={t.id}
              activeOpacity={0.8}
              onPress={() => handleSelect(t)}
              onLongPress={() => setModalImage(t.preview)}
              style={[
                styles.card,
                isSelected && styles.cardSelected,
                locked && styles.cardLocked
              ]}
            >
              {/* PRO Badge */}
              {t.proOnly && (
                <View style={styles.proBadge}>
                  <Ionicons name="star" size={10} color="#FFF" style={{ marginRight: 2 }} />
                  <Text style={styles.proText}>PRO</Text>
                </View>
              )}

              {/* Selection Checkmark */}
              {isSelected && (
                <View style={styles.checkmarkBadge}>
                  <Ionicons name="checkmark" size={12} color="#FFF" />
                </View>
              )}

              <View style={styles.imageContainer}>
                <Image
                  source={t.preview}
                  resizeMode="cover"
                  style={styles.image}
                />
                {locked && (
                  <View style={styles.lockOverlay}>
                    <View style={styles.lockIconContainer}>
                      <Ionicons name="lock-closed" size={20} color="#FFF" />
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.footer}>
                <Text style={[styles.templateName, isSelected && styles.templateNameSelected]}>
                  {t.name}
                </Text>
                {/* <TouchableOpacity 
                  onPress={() => setModalImage(t.preview)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="eye-outline" size={16} color="#718096" />
                </TouchableOpacity> */}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 🖼️ Full-screen Preview Modal */}
      <Modal
        visible={!!modalImage}
        transparent
        animationType="fade"
        onRequestClose={() => setModalImage(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalImage(null)} />
          <View style={styles.previewContainer}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalImage(null)}
            >
              <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
            {modalImage && (
              <Image
                source={modalImage}
                resizeMode="contain"
                style={styles.previewImage}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* 💎 Upgrade Modal */}
      <Modal
        visible={showUpgradeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowUpgradeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowUpgradeModal(false)} />
          <View style={styles.upgradeCard}>
            <View style={styles.upgradeIconContainer}>
              <Ionicons name="diamond" size={32} color="#B794F4" />
            </View>
            <Text style={styles.upgradeTitle}>Unlock Premium Templates</Text>
            <Text style={styles.upgradeDescription}>
              This template is available exclusively for Pro members. Upgrade now to access all premium designs and features.
            </Text>

            <View style={styles.upgradeButtons}>
              <TouchableOpacity
                onPress={() => setShowUpgradeModal(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Maybe Later</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setShowUpgradeModal(false);
                  if (onUpgradePress) onUpgradePress();
                  else Alert.alert("Upgrade", "Redirecting to upgrade screen...");
                }}
                style={styles.upgradeButton}
              >
                <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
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
    marginVertical: 10,
  },
  scrollContent: {
    paddingHorizontal: 4,
    paddingVertical: 10,
  },
  card: {
    width: 140,
    height: 200,
    marginRight: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'visible', // Allow badges to pop out if needed, but usually hidden by rounded corners
  },
  cardSelected: {
    borderColor: '#3182CE',
    transform: [{ scale: 1.02 }],
    shadowColor: '#3182CE',
    shadowOpacity: 0.2,
  },
  cardLocked: {
    opacity: 0.9,
  },
  imageContainer: {
    flex: 1,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F7FAFC',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(4px)', // Works on some platforms, ignored on others
  },
  footer: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#FFF',
  },
  templateName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  templateNameSelected: {
    color: '#3182CE',
    fontWeight: '700',
  },
  proBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#2D3748',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  proText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  checkmarkBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#3182CE',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContainer: {
    width: width * 0.9,
    height: '80%',
    backgroundColor: 'transparent',
    borderRadius: 16,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 50,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    padding: 8,
  },

  // Upgrade Modal
  upgradeCard: {
    width: '85%',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  upgradeIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FAF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  upgradeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 8,
    textAlign: 'center',
  },
  upgradeDescription: {
    fontSize: 15,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  upgradeButtons: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#EDF2F7',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4A5568',
  },
  upgradeButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#000',
    alignItems: 'center',
  },
  upgradeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
});
