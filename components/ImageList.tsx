import { MarkerImage } from '@/types';
import React from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
    images: MarkerImage[];
    onDelete: (id: number) => void;
}

export default function ImageList({ images, onDelete }: Props) {
    if (images.length === 0) {
        return <Text style={styles.emptyText}>Нет изображений</Text>;
    }

    return (
        <FlatList
            data={images}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            style={styles.list}
            renderItem={({ item }) => (
                <View style={styles.imageContainer}>
                    <Image source={{ uri: item.uri }} style={styles.image} />
                    <TouchableOpacity 
                        style={styles.deleteButton} 
                        onPress={() => onDelete(item.id)}
                    >
                        <Text style={styles.deleteText}>X</Text>
                    </TouchableOpacity>
                </View>
            )}
        />
    );
}

const styles = StyleSheet.create({
    list: { marginVertical: 10 },
    emptyText: { textAlign: 'center', color: '#666', marginVertical: 20 },
    imageContainer: { marginRight: 10, position: 'relative' },
    image: { width: 100, height: 100, borderRadius: 8 },
    deleteButton: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: 'red',
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteText: { color: 'white', fontSize: 12, fontWeight: 'bold' }
});