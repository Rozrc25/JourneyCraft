import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
} from 'react-native'
import { showToast } from "../../../utils/toast";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useEffect, useState } from 'react'
import { useRouter } from 'expo-router'
import { Colors } from '../../../constants/Colors'
import Ionicons from '@expo/vector-icons/Ionicons';
import { auth } from '../../../configs/FirebaseConfig';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';

export default function SignIn() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        // If a session is already restored, skip the form. Unsubscribe on unmount
        // so the listener doesn't keep redirecting from other screens.
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                router.replace('/mytrip');
            }
        });
        return unsubscribe;
    }, []);

    const onSignIn = () => {
        if (!email.trim() || !password) {
            showToast("Please Enter Email & Password");
            return;
        }

        signInWithEmailAndPassword(auth, email.trim(), password)
            .then((userCredential) => {
                const user = userCredential.user;
                router.replace('/mytrip');
                showToast("Welcome " + user.email);
            })
            .catch((error) => {
                const errorCode = error.code;
                console.log(errorCode, error.message);
                if (errorCode === 'auth/invalid-credential') {
                    showToast("Invalid Email or Password");
                } else {
                    showToast(error.message);
                }
            });
    };

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <TouchableOpacity
                        onPress={() => router.back()}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        style={styles.back}
                    >
                        <Ionicons name="arrow-back" size={24} color={Colors.PRIMARY} />
                    </TouchableOpacity>

                    <Text style={styles.title}>Let's Sign You In</Text>
                    <Text style={styles.subtitle}>Welcome Back</Text>
                    <Text style={styles.subtitleBold}>You've been missed</Text>

                    {/* Email */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            value={email}
                            onChangeText={setEmail}
                            style={styles.input}
                            placeholder='Enter your Email'
                            placeholderTextColor={Colors.GRAY}
                            autoCapitalize='none'
                            autoCorrect={false}
                            keyboardType='email-address'
                            textContentType='emailAddress'
                        />
                    </View>

                    {/* Password */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            value={password}
                            onChangeText={setPassword}
                            style={styles.input}
                            placeholder='Enter your Password'
                            placeholderTextColor={Colors.GRAY}
                            secureTextEntry
                            autoCapitalize='none'
                            autoCorrect={false}
                            textContentType='password'
                            returnKeyType='go'
                            onSubmitEditing={onSignIn}
                        />
                    </View>

                    <TouchableOpacity onPress={onSignIn} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Sign In</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.replace('auth/Sign-up')}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryButtonText}>Create Account</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: Colors.WHITE },
    flex: { flex: 1 },
    content: { flexGrow: 1, padding: 25, paddingTop: 15 },
    back: { alignSelf: 'flex-start', paddingVertical: 4 },
    title: { fontFamily: 'outfit-Bold', fontSize: 30, marginTop: 10, color: Colors.PRIMARY },
    subtitle: { fontFamily: 'outfit', fontSize: 30, color: Colors.GRAY, marginTop: 20 },
    subtitleBold: { fontFamily: 'outfit-Bold', fontSize: 30, color: Colors.GRAY, marginTop: 10 },
    field: { marginTop: 30 },
    label: { fontFamily: 'outfit', fontSize: 14, color: Colors.PRIMARY, marginBottom: 6 },
    input: {
        height: 54,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderRadius: 15,
        borderColor: Colors.GRAY,
        fontFamily: 'outfit',
        fontSize: 16,
        color: Colors.PRIMARY,
        backgroundColor: Colors.WHITE,
    },
    primaryButton: {
        padding: 15,
        backgroundColor: Colors.PRIMARY,
        borderRadius: 15,
        marginTop: 50,
    },
    primaryButtonText: {
        color: Colors.WHITE,
        textAlign: 'center',
        fontFamily: 'outfit-Medium',
        fontSize: 16,
    },
    secondaryButton: {
        padding: 15,
        backgroundColor: Colors.WHITE,
        borderRadius: 15,
        marginTop: 20,
        borderWidth: 1,
        borderColor: Colors.PRIMARY,
    },
    secondaryButtonText: {
        color: Colors.PRIMARY,
        textAlign: 'center',
        fontFamily: 'outfit-Medium',
        fontSize: 16,
    },
})
