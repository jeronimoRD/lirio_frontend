import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, Plus, Search, Shirt, X } from 'lucide-react-native';
import { useTabBarClearance } from '../LiquidGlass/TabBarClearance';

import ConfirmModal from '../ConfirmModal';
import ScreenHeader from '../ScreenHeader';
import OutfitCard from '../outfits/OutfitCard';
import GarmentFilter from '../wardrobe/GarmentFilter';
import { useWardrobe } from '../../hooks/tabs/useWardrobe';

const BURGUNDY = '#A81245';

export default function Favorites() {
  const {
    outfits,
    totalOutfits,
    loading,
    error,
    garmentTypeId,
    selectGarmentType,
    piecesOfType,
    selectedPostId,
    togglePiece,
    query,
    setQuery,
    editOutfit,
    deleteTarget,
    deleting,
    askDelete,
    cancelDelete,
    onDeleteConfirmed,
  } = useWardrobe();

  const router = useRouter();
  const clearance = useTabBarClearance();

  const goExplore = () => {
    router.replace('/(tabs)/explore');
  };

  const [focused, setFocused] = useState(false);

  const showSpinner = loading && totalOutfits === 0;
  const filtering = !!garmentTypeId || query.trim().length > 0;
  const showGarmentFilter = focused || query.length > 0 || !!garmentTypeId;

  return (
    <View className="flex-1 bg-screen">
      <FlatList
        data={outfits}
        numColumns={2}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        keyExtractor={(outfit) => outfit.id}
        columnWrapperStyle={{ gap: 16, paddingHorizontal: 18 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: clearance, gap: 16 }}
        renderItem={({ item }) => (
          <View className="flex-1">
            <OutfitCard
              outfit={item}
              onEdit={() => editOutfit(item)}
              onDelete={() => askDelete(item)}
            />
          </View>
        )}
        ListHeaderComponent={
          <View>
            <ScreenHeader title="Mi vestidor" />

            <View className="gap-4 px-[18px] pt-2">
              <View className="flex-row items-center gap-3">
                <View
                  className="h-[50px] flex-1 flex-row items-center gap-2 rounded-full border border-line bg-white px-4"
                  style={focused ? { borderColor: BURGUNDY } : undefined}>
                  <Search size={18} color="#A09B95" />

                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Buscar outfits..."
                    placeholderTextColor="#A09B95"
                    className="flex-1 text-sm text-ink"
                    autoCapitalize="none"
                    returnKeyType="search"
                  />

                  {query.length > 0 && (
                    <Pressable
                      onPress={() => setQuery('')}
                      hitSlop={8}
                      accessibilityLabel="Limpiar búsqueda">
                      <X size={16} color="#A09B95" />
                    </Pressable>
                  )}
                </View>

                <Pressable
                  onPress={() => router.push('/outfit/new')}
                  accessibilityRole="button"
                  accessibilityLabel="Crear outfit"
                  className="h-[50px] w-[50px] items-center justify-center rounded-full bg-brand active:opacity-80">
                  <Plus size={22} color="#FFFFFF" />
                </Pressable>
              </View>

              {showGarmentFilter && (
                <GarmentFilter
                  value={garmentTypeId}
                  onChange={selectGarmentType}
                  pieces={piecesOfType}
                  selectedPostId={selectedPostId}
                  onSelectPiece={togglePiece}
                />
              )}

              {!!error && (
                <View className="rounded-card border border-brand-line bg-brand-tint p-5">
                  <Text className="text-[13px] leading-5 text-brand">{error}</Text>
                </View>
              )}
            </View>
          </View>
        }
        ListFooterComponent={
          <View className="px-[18px]">
            {showSpinner && (
              <View className="items-center py-12">
                <ActivityIndicator color={BURGUNDY} />
              </View>
            )}

            {!loading && !error && filtering && outfits.length === 0 && totalOutfits > 0 && (
              <View className="items-center rounded-card border border-line bg-white px-6 py-9">
                <Text className="text-center font-['Lora-Italic'] text-[19px] text-ink">
                  Ningún outfit coincide
                </Text>
              </View>
            )}

            {!loading && !error && totalOutfits === 0 && (
              <View className="items-center rounded-card border border-line bg-white px-6 py-9">
                <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-icon-well">
                  <Shirt size={23} color={BURGUNDY} strokeWidth={1.4} />
                </View>

                <Text className="text-center font-['Lora-Italic'] text-[20px] text-ink">
                  Aún no tienes outfits
                </Text>
              </View>
            )}

            <Pressable
              onPress={goExplore}
              accessibilityRole="button"
              className="mt-6 min-h-[48px] flex-row items-center justify-center gap-2 rounded-full border border-line bg-white px-5 active:opacity-80">
              <Text className="text-[13px] font-semibold text-brand">Explorar outfits</Text>
              <ArrowRight size={16} color={BURGUNDY} />
            </Pressable>
          </View>
        }
      />

      <ConfirmModal
        visible={deleteTarget !== null}
        title="¿Eliminar outfit?"
        message={
          deleteTarget
            ? `Se eliminará el outfit "${deleteTarget.name}". Las prendas no se borran.`
            : undefined
        }
        confirmLabel="Eliminar"
        danger
        loading={deleting}
        onConfirm={onDeleteConfirmed}
        onCancel={cancelDelete}
      />
    </View>
  );
}