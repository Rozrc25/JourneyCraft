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
import React, { useState } from 'react'
import { Colors } from '../../../constants/Colors'
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { auth } from '../../../configs/FirebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';

export default function SignUp() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');

    const onCreateAccount = () => {
        if (!email.trim() || !password || !fullName.trim()) {
            showToast('Please enter all details');
            return;
        }

        createUserWithEmailAndPassword(auth, email.trim(), password)
            .then(() => {
                router.replace('/mytrip');
            })
            .catch((error) => {
                console.log(error.code, error.message);
                if (error.code === 'auth/email-already-in-use') {
                    showToast('This email is already registered');
                } else if (error.code === 'auth/weak-password') {
                    showToast('Password should be at least 6 characters');
                } else if (error.code === 'auth/invalid-email') {
                    showToast('Please enter a valid email');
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

                    <Text style={styles.title}>Create New Account</Text>

                    {/* Name */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Full Name</Text>
                        <TextInput
                            value={fullName}
                            onChangeText={setFullName}
                            style={styles.input}
                            placeholder='Enter your name'
                            placeholderTextColor={Colors.GRAY}
                            autoCapitalize='words'
                            textContentType='name'
                        />
                    </View>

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
                            textContentType='newPassword'
                            returnKeyType='go'
                            onSubmitEditing={onCreateAccount}
                        />
                    </View>

                    <TouchableOpacity onPress={onCreateAccount} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Create Account</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.replace('auth/Sign-in')}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryButtonText}>Sign In</Text>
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
    title: { fontFamily: 'outfit-Bold', fontSize: 28, marginTop: 10, color: Colors.PRIMARY },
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
