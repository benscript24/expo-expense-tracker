import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

const CustomSplashScreen = ({ onFinish }) => {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const textSlideAnim = useRef(new Animated.Value(20)).current;
  const subtitleSlideAnim = useRef(new Animated.Value(20)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(-width)).current;
  const shadowAnim = useRef(new Animated.Value(0)).current;
  
  // Use state for progress width instead of Animated.Value
  const [progressWidth, setProgressWidth] = useState(0);
  
  // Create a pulse animation effect
  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };
  
  // Create a shimmer effect animation
  const startShimmerAnimation = () => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: width,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();
  };
  
  // Shadow animation
  const startShadowAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shadowAnim, {
          toValue: 10,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(shadowAnim, {
          toValue: 5,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    ).start();
  };
  
  // Create shimmer interpolation
  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [-width, width],
    outputRange: [-width, width],
  });

  useEffect(() => {
    // Start all continuous animations
    startPulseAnimation();
    startShimmerAnimation();
    startShadowAnimation();
    
    // Main animation sequence for logo and text
    const animateLogoAndText = () => {
      Animated.sequence([
        // Logo animation
        Animated.parallel([
          // Fade in logo
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          // Scale up logo with spring effect for bounce
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 7,
            tension: 40,
            useNativeDriver: true,
          }),
        ]),
        
        // Text animations after logo appears
        Animated.parallel([
          // Slide in title text
          Animated.timing(textSlideAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
          // Slight delay before subtitle appears
          Animated.sequence([
            Animated.delay(250),
            Animated.timing(subtitleSlideAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]).start(() => {
        // Start progress bar animation after logo and text animations
        animateProgressBar();
      });
    };
    
    // Separate function for progress bar animation using setState
    const animateProgressBar = () => {
      // Use requestAnimationFrame and setState for smooth progress animation
      let startTime = null;
      const duration = 1500; // 1.5 seconds
      const maxWidth = width - 80;
      
      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Update progress width using setState
        setProgressWidth(progress * maxWidth);
        
        if (progress < 1) {
          // Continue animation
          requestAnimationFrame(step);
        } else {
          // Animation complete
          setTimeout(() => {
            onFinish();
          }, 300);
        }
      };
      
      requestAnimationFrame(step);
    };
    
    // Start the animation sequence
    animateLogoAndText();
    
  }, [fadeAnim, scaleAnim, textSlideAnim, subtitleSlideAnim, onFinish, width, shimmerAnim, shadowAnim]);

  // Dynamic gradient colors based on theme
  const gradientColors = theme.name === 'dark' 
    ? ['#121212', '#1E1E1E', '#252525'] 
    : ['#F8F8F8', '#FFFFFF', '#F0F0F0'];
    
  // Accent gradient colors
  const accentGradient = theme.name === 'dark'
    ? ['#8F85FF', '#6C5CE7', '#5348C0']
    : ['#6C5CE7', '#8F85FF', '#A89BFF'];

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Decorative circles in background */}
      <View style={styles.backgroundDecoration}>
        <Animated.View style={[
          styles.decorCircle1, 
          { transform: [{ scale: pulseAnim }],
            backgroundColor: theme.name === 'dark' ? 'rgba(108, 92, 231, 0.15)' : 'rgba(108, 92, 231, 0.1)' 
          }
        ]} />
        <Animated.View style={[
          styles.decorCircle2, 
          { transform: [{ scale: pulseAnim }],
            backgroundColor: theme.name === 'dark' ? 'rgba(143, 133, 255, 0.1)' : 'rgba(143, 133, 255, 0.07)' 
          }
        ]} />
      </View>

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim }
            ],
          },
        ]}
      >
        {/* Logo with shadow and shimmer effect */}
        <Animated.View 
          style={[
            styles.logoWrapper,
            {
              shadowRadius: shadowAnim,
            }
          ]}
        >
          <LinearGradient
            colors={accentGradient}
            style={styles.logoBackground}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Image
              source={require('../assets/images/splash-icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            
            {/* Shimmer effect overlay */}
            <Animated.View 
              style={[
                styles.shimmerOverlay,
                {
                  transform: [{ translateX: shimmerTranslate }],
                }
              ]}
            />
          </LinearGradient>
        </Animated.View>
        
        {/* Title with slide-in animation */}
        <Animated.Text 
          style={[
            styles.title, 
            {
              color: theme.text,
              transform: [{ translateY: textSlideAnim }],
              opacity: fadeAnim
            }
          ]}
        >
          Expense Tracker
        </Animated.Text>
        
        {/* Subtitle with slide-in animation */}
        <Animated.Text 
          style={[
            styles.subtitle, 
            {
              color: theme.subText,
              transform: [{ translateY: subtitleSlideAnim }],
              opacity: fadeAnim
            }
          ]}
        >
          Manage your finances with ease
        </Animated.Text>
      </Animated.View>

      {/* Modern progress bar with gradient */}
      <View style={styles.progressContainer}>
        <LinearGradient
          colors={accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.progressBackground,
            { width: progressWidth }
          ]}
        >
          <View style={styles.progressBar} />
        </LinearGradient>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundDecoration: {
    position: 'absolute',
    width: width,
    height: height,
  },
  decorCircle1: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    top: -width * 0.4,
    left: -width * 0.2,
    opacity: 0.7,
  },
  decorCircle2: {
    position: 'absolute',
    width: width * 1.4,
    height: width * 1.4,
    borderRadius: width * 0.7,
    bottom: -width * 0.5,
    right: -width * 0.3,
    opacity: 0.5,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logoWrapper: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
    borderRadius: 28,
    marginBottom: 30,
  },
  logoBackground: {
    width: 140,
    height: 140,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    overflow: 'hidden', // Important for shimmer effect
    position: 'relative', // For positioning the shimmer overlay
  },
  logo: {
    width: 100,
    height: 100,
    zIndex: 2, // Keep logo above shimmer
  },
  shimmerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    width: '30%',
    transform: [{ skewX: '-20deg' }],
    zIndex: 3,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    opacity: 0.8,
    marginBottom: 50,
    letterSpacing: 0.3,
    textAlign: 'center',
    maxWidth: width * 0.8,
  },
  progressContainer: {
    width: width - 80,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 6,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 100,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  progressBackground: {
    height: '100%',
    borderRadius: 6,
  },
  progressBar: {
    height: '100%',
    borderRadius: 6,
  },
});

export default CustomSplashScreen;