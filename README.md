# GATE Tutor

A free Android app for students preparing for GATE, the engineering entrance exam in India. The goal is a live voice tutor that teaches one topic at a time and shows the explanation on screen.

**Status:** early development. The tutor's voice, lessons and accounts are not added yet.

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

## Building on Windows

If the build fails with a path longer than 260 characters, follow Expo's guide to [long paths on Windows](https://docs.expo.dev/troubleshooting/windows-long-paths/).
