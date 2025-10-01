import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';

export default function RecipeGeneratorHome() {
  const [recipe, setRecipe] = useState('');
  const [groceryList, setGroceryList] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Mock YouTube videos data
  const mockVideos = [
    {
      id: { videoId: '9KX7ic-2uIM' },
      snippet: {
        title: 'Quick & Easy Breakfast Recipes',
        channelTitle: 'Cooking Master',
        thumbnails: {
          medium: { url: 'https://i.ytimg.com/vi/zqF6krQAb-o/maxresdefault.jpg' }
        }
      }
    },
    {
      id: { videoId: '2WaW-MS4uHM' },
      snippet: {
        title: 'Healthy Lunch Ideas',
        channelTitle: 'Food Network',
        thumbnails: {
          medium: { url: 'https://www.airbeam.tv/wp-content/uploads/2022/09/two-women-using-knives-in-front-of-camera.jpg' }
        }
      }
    },
    {
      id: { videoId: 'p38CynvRYfo' },
      snippet: {
        title: 'Dinner Recipes for Beginners',
        channelTitle: 'Chef Tutorials',
        thumbnails: {
          medium: { url: 'https://www.airbeam.tv/wp-content/uploads/2022/09/two-women-using-knives-in-front-of-camera.jpg' }
        }
      }
    },
    {
      id: { videoId: 'SR4Gndcyl3M' },
      snippet: {
        title: 'Dinner Recipes for Beginners',
        channelTitle: 'Chef Tutorials',
        thumbnails: {
          medium: { url: 'https://cdn.mos.cms.futurecdn.net/w8dfYsMNpN4VTJsgWkAvGX-1200-80.jpg' }
        }
      }
    },
    {
      id: { videoId: 'UKB4Il8LXzA' },
      snippet: {
        title: 'Dinner Recipes for Beginners',
        channelTitle: 'Chef Tutorials',
        thumbnails: {
          medium: { url: 'https://img.freepik.com/premium-psd/cooking-recipes-youtube-banner-cover-design-template_995965-249.jpg' }
        }
      }
    }
  ];

  // Get user email from local storage
  useEffect(() => {
    const getUserEmail = async () => {
      try {
        const email = await AsyncStorage.getItem('userEmail');
        if (email) {
          setUserEmail(email);
        }
      } catch (error) {
        console.error('Error getting user email:', error);
      }
    };

    getUserEmail();
    fetchYouTubeVideos();
  }, []);

  // Loading progress animation
  useEffect(() => {
    let interval;
    if (isGenerating) {
      setLoadingProgress(0);
      interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 90) return prev; // Stop at 90% until actual response
          return prev + Math.random() * 10;
        });
      }, 500);
    } else {
      setLoadingProgress(0);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const fetchYouTubeVideos = async () => {
    setLoadingVideos(true);
    try {
      // Using mock data for demo
      setTimeout(() => {
        setYoutubeVideos(mockVideos);
        setLoadingVideos(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching videos:', error);
      setYoutubeVideos(mockVideos);
      setLoadingVideos(false);
    }
  };

  const playVideo = (videoId) => {
    setSelectedVideo(videoId);
    setPlaying(true);
  };

  const closeVideo = () => {
    setSelectedVideo(null);
    setPlaying(false);
  };

  const openInYouTube = (videoId) => {
    const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
    Linking.openURL(youtubeUrl).catch(err => 
      console.error('Error opening YouTube:', err)
    );
  };

  const generateRecipe = async (mealType) => {
    setSelectedMealType(mealType);
    setIsGenerating(true);
    setRecipe('');
    setGroceryList('');
    
    try {
      // Get email from state or storage
      let email = userEmail;
      if (!email) {
        const storedEmail = await AsyncStorage.getItem('userEmail');
        if (!storedEmail) {
          throw new Error('User email not found. Please log in again.');
        }
        email = storedEmail;
        setUserEmail(storedEmail);
      }

      // Capitalize first letter of meal type
      const formattedMealType = mealType.charAt(0).toUpperCase() + mealType.slice(1);

      const response = await fetch('https://a02e1543e2fc.ngrok-free.app/api/getRecipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userEmail: email,
          foodType: formattedMealType // Fixed: Now properly sending foodType
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API request failed: ${errorText}`);
      }

      const data = await response.json();
      
      // Set loading to 100% when response received
      setLoadingProgress(100);
      
      // Store both recipe and grocery list
      if (data.recipe) {
        setRecipe(data.recipe);
      }
      if (data.groceryList) {
        setGroceryList(data.groceryList);
      }
      
    } catch (error) {
      console.error('Error generating recipe:', error);
      Alert.alert(
        'Error', 
        error.message || 'Failed to generate recipe. Please try again.'
      );
      setRecipe('');
      setGroceryList('');
    } finally {
      setIsGenerating(false);
      setLoadingProgress(0);
    }
  };

  const getMealIcon = (mealType) => {
    switch(mealType) {
      case 'breakfast': return '🥞';
      case 'lunch': return '🍲';
      case 'dinner': return '🍽️';
      default: return '🍳';
    }
  };

  const MealButton = ({ mealType, icon, title, onPress }) => (
    <TouchableOpacity
      style={[
        styles.mealButton,
        selectedMealType === mealType && styles.mealButtonSelected
      ]}
      onPress={() => onPress(mealType)}
      disabled={isGenerating}
    >
      <Text style={styles.mealIcon}>{icon}</Text>
      <Text style={[
        styles.mealTitle,
        selectedMealType === mealType && styles.mealTitleSelected
      ]}>
        {title}
      </Text>
      {isGenerating && selectedMealType === mealType && (
        <View style={styles.buttonLoader}>
          <ActivityIndicator size="small" color="#ff8c00" />
        </View>
      )}
    </TouchableOpacity>
  );

  const VideoCard = ({ video }) => (
    <TouchableOpacity 
      style={styles.videoCard}
      onPress={() => playVideo(video.id.videoId)}
    >
      <View style={styles.videoThumbnail}>
        <Image 
          source={{ uri: video.snippet.thumbnails.medium.url }}
          style={styles.thumbnailImage}
        />
        <View style={styles.playButtonOverlay}>
          <Text style={styles.playIcon}>▶</Text>
        </View>
      </View>
      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {video.snippet.title}
        </Text>
        <Text style={styles.videoChannel}>{video.snippet.channelTitle}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Video Player Modal */}
      {selectedVideo && (
        <View style={styles.videoModal}>
          <View style={styles.videoModalContent}>
            <View style={styles.videoHeader}>
              <TouchableOpacity onPress={closeVideo} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => openInYouTube(selectedVideo)} 
                style={styles.youtubeButton}
              >
                <Text style={styles.youtubeButtonText}>Open in YouTube</Text>
              </TouchableOpacity>
            </View>
            
            <YoutubePlayer
              height={250}
              play={playing}
              videoId={selectedVideo}
              onChangeState={(state) => {
                if (state === 'ended') {
                  setPlaying(false);
                }
              }}
            />
          </View>
        </View>
      )}
      
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.menuDot} />
            <TouchableOpacity style={styles.menuDot} />
            <TouchableOpacity style={styles.menuDot} />
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Create Amazing{'\n'}Recipes</Text>
          <Text style={styles.heroSubtitle}>
            AI-powered recipes based on your groceries
          </Text>
          {userEmail ? (
            <Text style={styles.userEmail}>Welcome, {userEmail}</Text>
          ) : null}
        </View>

        {/* Meal Type Selection */}
        <View style={styles.mealSection}>
          <Text style={styles.sectionTitle}>Choose Meal Type</Text>
          <View style={styles.mealButtonsContainer}>
            <MealButton
              mealType="breakfast"
              icon="🌅"
              title="Breakfast"
              onPress={generateRecipe}
            />
            
            <MealButton
              mealType="lunch"
              icon="🌞"
              title="Lunch"
              onPress={generateRecipe}
            />
            
            <MealButton
              mealType="dinner"
              icon="🌙"
              title="Dinner"
              onPress={generateRecipe}
            />
          </View>
        </View>

        {/* Recipe Display */}
        {(recipe || groceryList || isGenerating) && (
          <View style={styles.recipeSection}>
            <Text style={styles.sectionTitle}>
              {getMealIcon(selectedMealType)} Your {selectedMealType.charAt(0).toUpperCase() + selectedMealType.slice(1)} Recipe
            </Text>
            <View style={styles.recipeCard}>
              {isGenerating ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#ff8c00" />
                  <Text style={styles.loadingText}>
                    🤖 AI is cooking up your recipe...
                  </Text>
                  <View style={styles.progressBarContainer}>
                    <View 
                      style={[
                        styles.progressBar, 
                        { width: `${loadingProgress}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {Math.round(loadingProgress)}%
                  </Text>
                  <Text style={styles.loadingSubtext}>
                    This may take a moment as we analyze your groceries...
                  </Text>
                </View>
              ) : (
                <ScrollView style={styles.recipeScroll}>
                  {groceryList && (
                    <View style={styles.grocerySection}>
                      <Text style={styles.groceryTitle}>🛒 Available Groceries</Text>
                      <Text style={styles.groceryText}>{groceryList}</Text>
                      <View style={styles.divider} />
                    </View>
                  )}
                  {recipe && (
                    <View style={styles.recipeContent}>
                      <Text style={styles.recipeText}>{recipe}</Text>
                    </View>
                  )}
                </ScrollView>
              )}
            </View>
          </View>
        )}

        {/* YouTube Videos Section */}
        <View style={styles.videoSection}>
          <View style={styles.videoHeaderRow}>
            <Text style={styles.sectionTitle}>Cooking Videos</Text>
            <TouchableOpacity onPress={fetchYouTubeVideos} style={styles.refreshButton}>
              {loadingVideos ? (
                <ActivityIndicator size="small" color="#ff8c00" />
              ) : (
                <Text style={styles.refreshText}>↻</Text>
              )}
            </TouchableOpacity>
          </View>
          
          {loadingVideos ? (
            <View style={styles.videosLoadingContainer}>
              <ActivityIndicator size="large" color="#ff8c00" />
              <Text style={styles.loadingText}>Loading videos...</Text>
            </View>
          ) : (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.videoScrollView}
            >
              {youtubeVideos.map((video, index) => (
                <VideoCard key={index} video={video} />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  
  // Header Styles
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    shadowColor: '#ff8c00',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 4,
  },
  menuDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ff8c00',
  },

  // Hero Styles
  hero: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
    backgroundColor: '#fff8f3',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ff8c00',
    textAlign: 'center',
    marginBottom: 15,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 10,
  },
  userEmail: {
    fontSize: 14,
    color: '#ff8c00',
    fontStyle: 'italic',
  },

  // Meal Section
  mealSection: {
    paddingHorizontal: 20,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  mealButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  mealButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  mealButtonSelected: {
    borderColor: '#ff8c00',
    backgroundColor: '#fff8f3',
  },
  mealIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  mealTitleSelected: {
    color: '#ff8c00',
  },
  buttonLoader: {
    position: 'absolute',
    bottom: 5,
  },

  // Recipe Section
  recipeSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  recipeCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    minHeight: 200,
    shadowColor: '#ff8c00',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    color: '#ff8c00',
    fontWeight: '600',
  },
  loadingSubtext: {
    marginTop: 10,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginTop: 20,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#ff8c00',
    borderRadius: 4,
  },
  progressText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  recipeScroll: {
    flex: 1,
  },
  grocerySection: {
    marginBottom: 20,
  },
  groceryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff8c00',
    marginBottom: 10,
  },
  groceryText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
    backgroundColor: '#fff8f3',
    padding: 12,
    borderRadius: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 15,
  },
  recipeContent: {
    flex: 1,
  },
  recipeText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },

  // Video Section
  videoSection: {
    marginBottom: 20,
  },
  videoHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  refreshButton: {
    padding: 8,
    backgroundColor: '#fff3e0',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshText: {
    fontSize: 18,
    color: '#ff8c00',
    fontWeight: 'bold',
  },
  videosLoadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoScrollView: {
    paddingLeft: 20,
  },
  videoCard: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 15,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  videoThumbnail: {
    height: 160,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    position: 'relative',
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playIcon: {
    fontSize: 40,
    color: '#fff',
  },
  videoInfo: {
    padding: 15,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  videoChannel: {
    fontSize: 14,
    color: '#666',
  },

  // Video Modal Styles
  videoModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoModalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    margin: 20,
    width: '90%',
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#333',
    fontWeight: 'bold',
  },
  youtubeButton: {
    backgroundColor: '#ff0000',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  youtubeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  
  bottomSpacing: {
    height: 30,
  },
});