const { withAppBuildGradle } = require('expo/config-plugins');

const PREFIX = 'SAVEUP_UPLOAD';
const STORE_FILE = `${PREFIX}_STORE_FILE`;

const releaseSigningConfig = `
        release {
            if (project.hasProperty('${STORE_FILE}')) {
                storeFile file(${STORE_FILE})
                storePassword ${PREFIX}_STORE_PASSWORD
                keyAlias ${PREFIX}_KEY_ALIAS
                keyPassword ${PREFIX}_KEY_PASSWORD
            }
        }`;

const releaseSigningSelector = `signingConfig project.hasProperty('${STORE_FILE}') ? signingConfigs.release : signingConfigs.debug`;

const signingConfigsPattern = /(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/;
const releaseBuildTypePattern = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;

function applyReleaseSigning(buildGradle) {
  if (buildGradle.includes(STORE_FILE)) {
    return buildGradle;
  }

  if (!signingConfigsPattern.test(buildGradle) || !releaseBuildTypePattern.test(buildGradle)) {
    throw new Error('withAndroidReleaseSigning: android/app/build.gradle não tem o formato esperado.');
  }

  return buildGradle
    .replace(releaseBuildTypePattern, `$1${releaseSigningSelector}`)
    .replace(signingConfigsPattern, `$1${releaseSigningConfig}`);
}

function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== 'groovy') {
      throw new Error('withAndroidReleaseSigning: só build.gradle em Groovy é suportado.');
    }
    modConfig.modResults.contents = applyReleaseSigning(modConfig.modResults.contents);
    return modConfig;
  });
}

module.exports = withAndroidReleaseSigning;
module.exports.applyReleaseSigning = applyReleaseSigning;
