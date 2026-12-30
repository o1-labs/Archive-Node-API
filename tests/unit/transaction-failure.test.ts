import { describe, test } from 'node:test';
import assert from 'node:assert';
import {
  TransactionFailure,
  parseTransactionFailure,
} from '../../src/blockchain/transaction-failure.js';

describe('TransactionFailure', () => {
  test('has every case of the node, Transaction_status.Failure', () => {
    assert.strictEqual(Object.values(TransactionFailure).length, 45);
  });

  test('parses each name the archive stores', () => {
    for (const failure of Object.values(TransactionFailure)) {
      assert.strictEqual(parseTransactionFailure(failure), failure);
    }
  });

  test('parses the app-state precondition with the index of its field', () => {
    for (const index of [0, 7, 31]) {
      assert.strictEqual(
        parseTransactionFailure(
          `Account_app_state_${index}_precondition_unsatisfied`
        ),
        TransactionFailure.AccountAppStatePreconditionUnsatisfied
      );
    }
  });

  test('does not parse a name the node does not have', () => {
    assert.strictEqual(parseTransactionFailure('Not_a_failure'), undefined);
    assert.strictEqual(parseTransactionFailure('cancelled'), undefined);
    assert.strictEqual(
      parseTransactionFailure('Account_app_state_x_precondition_unsatisfied'),
      undefined
    );
  });
});
