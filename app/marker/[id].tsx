import ImageList from '@/components/ImageList';
import { useDatabase } from '@/context/DatabaseContext';
import { useMarkers } from '@/context/MarkersContext';
import { MarkerImage } from '@/types';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, View } from 'react-native';

export default function MarkerDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    
    const { getMarkerImages, addImage, deleteImage } = useDatabase();
    const { markers, removeMarker } = useMarkers();

    const [images, setImages] = useState<MarkerImage[]>([]);
    const [loading, setLoading] = useState(true);

    const markerId = Number(id);
    const marker = markers.find(m => m.id === markerId);

    // Загрузка изображений при открытии экрана
    useEffect(() => {
        loadImages();
    }, [markerId]);

    const loadImages = async () => {
        try {
            setLoading(true);
            const data = await getMarkerImages(markerId);
            setImages(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.5,
        });

        if (!result.canceled) {
            try {
                await addImage(markerId, result.assets[0].uri);
                loadImages();
            } catch (e) {
                Alert.alert("Ошибка", "Не удалось сохранить фото");
            }
        }
    };

    const handleDeleteImage = async (imgId: number) => {
        try {
            await deleteImage(imgId);
            loadImages();
        } catch (e) {
            Alert.alert("Ошибка", "Не удалось удалить фото");
        }
    };

    const handleDeleteMarker = async () => {
        Alert.alert(
            "Удаление",
            "Вы уверены? Все фото тоже удалятся.",
            [
                { text: "Отмена", style: "cancel" },
                { 
                    text: "Удалить", 
                    style: "destructive", 
                    onPress: async () => {
                        await removeMarker(markerId);
                        router.back();
                    }
                }
            ]
        );
    };

    if (!marker) {
        return (
            <View style={styles.center}>
                <Text>Маркер не найден</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Координаты:</Text>
            <Text>Широта: {marker.latitude.toFixed(4)}</Text>
            <Text>Долгота: {marker.longitude.toFixed(4)}</Text>

            <View style={styles.divider} />

            <Text style={styles.title}>Галерея ({images.length})</Text>
            
            {loading ? (
                <ActivityIndicator />
            ) : (
                <ImageList images={images} onDelete={handleDeleteImage} />
            )}

            <Button title="Добавить фото" onPress={handlePickImage} />
            
            <View style={styles.spacer} />
            
            <Button title="Удалить маркер" color="red" onPress={handleDeleteMarker} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: 'white' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, marginTop: 10 },
    divider: { height: 1, backgroundColor: '#ccc', marginVertical: 15 },
    spacer: { marginTop: 20 }
});