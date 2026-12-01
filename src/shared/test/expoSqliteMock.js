const { DatabaseSync } = require('node:sqlite');

const changeListeners = new Set();

const toParams = (params) => {
  if (params === undefined) return [];
  return Array.isArray(params) ? params : [params];
};

function openDatabaseSync() {
  const raw = new DatabaseSync(':memory:');

  return {
    execSync: (sql) => raw.exec(sql),
    getAllSync: (sql, params) => raw.prepare(sql).all(...toParams(params)),
    getFirstSync: (sql, params) => raw.prepare(sql).get(...toParams(params)) ?? null,
    runSync: (sql, params) => raw.prepare(sql).run(...toParams(params)),
    withTransactionSync: (task) => {
      raw.exec('BEGIN');
      try {
        task();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

function addDatabaseChangeListener(listener) {
  changeListeners.add(listener);
  return { remove: () => changeListeners.delete(listener) };
}

function emitDatabaseChange(tableName) {
  changeListeners.forEach((listener) =>
    listener({ databaseName: 'main', databaseFilePath: ':memory:', tableName, rowId: 1 })
  );
}

module.exports = { openDatabaseSync, addDatabaseChangeListener, emitDatabaseChange };
