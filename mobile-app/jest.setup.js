// AsyncStorage is a native module, so it is null under Jest. The package ships
// an in-memory mock for exactly this.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)
