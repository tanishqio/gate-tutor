# GATE Tutor

A free Android app for students preparing for GATE, the engineering entrance exam in India. The goal is a live voice tutor that teaches one topic at a time and shows the explanation on screen.

**Status:** early development. The live voice call is being tested. Lessons and accounts are not added yet.

## Built with

- [Expo](https://expo.dev) 58 and React Native
- TypeScript

## Run it

You need Node 22, Java 17, the Android SDK and an Android phone (version 10 or newer) with USB debugging turned on.

```sh
npm install
npm run android
```

After the first build, `npx expo start` is enough for most changes.

## Turn on the voice call

The tutor's voice uses the Gemini Live API. The key stays on the server and never goes into the app.

1. Outside this folder, make a file with one line: `GEMINI_API_KEY=your-key`.
2. In this folder, make a file named `.env.local` with one line: `SECRETS_FILE=/full/path/to/that/file`.
3. Stop and restart `npx expo start`.

## Building on Windows

If the build fails with a path longer than 260 characters, follow Expo's guide to [long paths on Windows](https://docs.expo.dev/troubleshooting/windows-long-paths/).
