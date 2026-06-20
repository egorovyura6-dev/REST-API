import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  // --- STANY DLA POBIERANIA DANYCH  ---
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- STANY DLA FORMULARZA ---
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [userId, setUserId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Automatyczne pobieranie danych po uruchomieniu aplikacji
  useEffect(() => {
    GetPosts();
  }, []);

  // --- METODA GET  ---
  const GetPosts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Błąd serwera: ${response.status}`);
      }
      const data = await response.json();
      setPosts(data.slice(0, 15)); // Ograniczenie do 15 dla czytelności UI
    } catch (err) {
      setError(err.message || "Wystąpił błąd podczas pobierania danych.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- METODA POST - Wysyłanie nowego posta  ---
  const createPost = async () => {
    // Walidacja pól formularza przed wysyłką
    if (!title.trim() || !body.trim() || !userId.trim()) {
      Alert.alert(
        "Błąd walidacji",
        "Wszystkie pola formularza muszą być uzupełnione.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=UTF-8",
        },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          userId: parseInt(userId.trim(), 10),
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Nie udało się dodać posta. Status: ${response.status}`,
        );
      }

      const newPost = await response.json();

      // Wyświetlenie odpowiedzi serwera i sukcesu 
      Alert.alert(
        "Sukces (Status 201)",
        `Serwer utworzył zasób!\n\nOdpowiedź serwera:\n${JSON.stringify(newPost, null, 2)}`,
      );

      // Aktualizacja lokalnej listy (dodanie nowo utworzonego obiektu na początek)
      setPosts((prevPosts) => [newPost, ...prevPosts]);

      // Czyszczenie pól formularza po sukcesie
      setTitle("");
      setBody("");
      setUserId("");
    } catch (err) {
      Alert.alert("Błąd sieci", err.message || "Nie można wysłać danych.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- METODA DELETE - Usuwanie posta (ZAKRES ROZSZERZONY) ---
  const deletePost = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Nie udało się usunąć. Status: ${response.status}`);
      }

      Alert.alert("Sukces (Status 200)", `Usunięto pomyślnie post o ID: ${id}`);

      // Aktualizacja lokalnego stanu - usunięcie elementu z UI
      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== id));
    } catch (err) {
      Alert.alert("Błąd", err.message);
    }
  };

  // Renderowanie pojedynczego elementu listy FlatList
  const renderPostItem = ({ item }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Text style={styles.postId}>ID: {item.id}</Text>
        {item.userId && (
          <Text style={styles.postUser}>User ID: {item.userId}</Text>
        )}
      </View>
      <Text style={styles.postTitle}>{item.title}</Text>
      <Text style={styles.postBody}>{item.body}</Text>

      {/* Przycisk usuwania  */}
      <Pressable
        style={styles.deleteButton}
        onPress={() => deletePost(item.id)}
      >
        <Text style={styles.deleteButtonText}>Usuń wpis (DELETE)</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        {/* SEKCJA B: FORMULARZ DODAWANIA */}
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Dodaj nowy wpis</Text>

          <TextInput
            style={styles.input}
            placeholder="Tytuł wpisu"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#888"
          />

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Treść wpisu..."
            value={body}
            onChangeText={setBody}
            multiline
            numberOfLines={3}
            placeholderTextColor="#888"
          />

          <TextInput
            style={styles.input}
            placeholder="ID Użytkownika (liczba)"
            value={userId}
            onChangeText={setUserId}
            keyboardType="numeric"
            placeholderTextColor="#888"
          />

          <Pressable
            style={[styles.submitButton, isSubmitting && styles.disabledButton]}
            onPress={createPost}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>
                Wyślij na serwer (POST)
              </Text>
            )}
          </Pressable>
        </View>

        {/* SEKCJA A: LISTA WPISÓW Z SERWERA */}
        <View style={styles.listContainer}>
          <View style={styles.listHeaderRow}>
            <Text style={styles.sectionTitle}>Wpisy z serwera (GET)</Text>
            <Pressable onPress={GetPosts} style={styles.refreshButton}>
              <Text style={styles.refreshButtonText}>Odśwież</Text>
            </Pressable>
          </View>

          {isLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#007aff" />
              <Text style={styles.infoText}>Pobieranie danych...</Text>
            </View>
          ) : error ? (
            <View style={styles.centerContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable style={styles.retryButton} onPress={fetchPosts}>
                <Text style={styles.retryButtonText}>Spróbuj ponownie</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={posts}
              keyExtractor={(item, index) =>
                item.id ? item.id.toString() : index.toString()
              }
              renderItem={renderPostItem}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <Text style={styles.infoText}>
                  Brak postów do wyświetlenia.
                </Text>
              }
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f7",
  },
  formContainer: {
    backgroundColor: "#ffffff",
    padding: 16,
    margin: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  listContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  listHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1c1c1e",
  },
  input: {
    backgroundColor: "#f9f9fb",
    borderWidth: 1,
    borderColor: "#d1d1d6",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    marginTop: 10,
    fontSize: 15,
    color: "#000",
  },
  textArea: {
    height: 70,
    paddingTop: 8,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#34c759",
    height: 44,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },
  disabledButton: {
    backgroundColor: "#a2e6b1",
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  refreshButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  refreshButtonText: {
    color: "#007aff",
    fontSize: 14,
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
  },
  infoText: {
    fontSize: 15,
    color: "#8e8e93",
    marginTop: 8,
  },
  errorText: {
    fontSize: 15,
    color: "#ff3b30",
    textAlign: "center",
    marginBottom: 12,
    fontWeight: "500",
  },
  retryButton: {
    backgroundColor: "#007aff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: 20,
  },
  postCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  postHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  postId: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8e8e93",
  },
  postUser: {
    fontSize: 12,
    fontWeight: "600",
    color: "#007aff",
  },
  postTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1c1c1e",
    marginBottom: 6,
  },
  postBody: {
    fontSize: 14,
    color: "#3a3a3c",
    lineHeight: 20,
    marginBottom: 10,
  },
  deleteButton: {
    alignSelf: "flex-start",
    backgroundColor: "#ff3b30",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  deleteButtonText: { color: "#ffffff", fontSize: 12, fontWeight: "600" },
});
