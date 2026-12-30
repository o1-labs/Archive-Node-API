/**
 * Integration tests for Archive Node API services against a real PostgreSQL database.
 *
 * These tests load the sample archive DB dump and run actual SQL queries through
 * the service layer, validating the full query pipeline end-to-end.
 *
 * The sample dump contains:
 * - 24 canonical blocks (heights 1-25), 15 orphaned blocks
 * - 1 pending block (inserted by test setup at height 26)
 * - 227 failed zkapp commands
 * - 1 applied zkapp command at height 25, appended to the dump by its "SDK
 *   integration coverage" block, with events, actions and a verification-key
 *   update for B62qiaEMrWiYdK7LcJ2ScdMyG8LzUxi7yaw17XvBD34on7UKfhAkRML
 * - 1 more applied zkapp command at height 25, inserted by test setup
 * - Coinbase internal commands
 * - 240 public keys, default token only
 */
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert';
import postgres from 'postgres';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EventsService } from '../../src/services/events-service/events-service.js';
import { ActionsService } from '../../src/services/actions-service/actions-service.js';
import { NetworkService } from '../../src/services/network-service/network-service.js';
import { BlocksService } from '../../src/services/blocks-service/blocks-service.js';
import { ZkappCommandsService } from '../../src/services/zkapp-commands-service/zkapp-commands-service.js';
import { VerificationKeyUpdatesService } from '../../src/services/verification-key-updates-service/verification-key-updates-service.js';
import { BlockStatusFilter } from '../../src/blockchain/types.js';
import { BlockSortByInput } from '../../src/resolvers-types.js';
import { DEFAULT_TOKEN_ID } from '../../src/blockchain/constants.js';
import { TracingState } from '../../src/tracing/tracer.js';
import {
  setupTestDatabase,
  teardownTestDatabase,
  createTestClient,
  connectionString,
} from './setup.js';

// Null tracing for tests
const nullOptions = { tracingState: new TracingState(undefined as any) };

let client: postgres.Sql;

before(
  async () => {
    await setupTestDatabase();
    client = createTestClient();
  },
  { timeout: 30000 }
);

after(async () => {
  await client.end();
  await teardownTestDatabase();
});

// ─── Blocks Service ──────────────────────────────────────────────────

describe('BlocksService (integration)', () => {
  let blocksService: BlocksService;

  before(() => {
    blocksService = new BlocksService(client);
  });

  test('returns blocks with default parameters', async () => {
    const blocks = await blocksService.getBlocks(null, null, null, nullOptions);
    assert.ok(blocks.length > 0, 'should return at least one block');
    // Verify each block has the expected shape
    for (const block of blocks) {
      assert.ok(block.stateHash, 'stateHash should be present');
      assert.ok(block.creator, 'creator should be present');
      assert.ok(block.dateTime, 'dateTime should be present');
      assert.ok(block.transactions, 'transactions should be present');
    }
  });

  test('returns blocks sorted DESC', async () => {
    const blocks = await blocksService.getBlocks(
      { canonical: true },
      10,
      'BLOCKHEIGHT_DESC' as any,
      nullOptions
    );
    assert.ok(blocks.length > 0);
    for (let i = 1; i < blocks.length; i++) {
      assert.ok(
        Number(blocks[i].blockHeight) <= Number(blocks[i - 1].blockHeight),
        `block ${i} height should be <= previous in DESC`
      );
    }
  });

  test('respects limit parameter', async () => {
    const blocks = await blocksService.getBlocks(null, 3, null, nullOptions);
    assert.strictEqual(blocks.length, 3);
  });

  test('filters by blockHeight_gte', async () => {
    const blocks = await blocksService.getBlocks(
      { blockHeight_gte: 20 },
      null,
      null,
      nullOptions
    );
    assert.ok(blocks.length > 0);
    for (const block of blocks) {
      assert.ok(
        block.blockHeight >= 20,
        `block height ${block.blockHeight} should be >= 20`
      );
    }
  });

  test('filters by blockHeight_lt', async () => {
    const blocks = await blocksService.getBlocks(
      { blockHeight_lt: 5 },
      null,
      null,
      nullOptions
    );
    assert.ok(blocks.length > 0);
    for (const block of blocks) {
      assert.ok(
        block.blockHeight < 5,
        `block height ${block.blockHeight} should be < 5`
      );
    }
  });

  test('filters by height range', async () => {
    const blocks = await blocksService.getBlocks(
      { blockHeight_gte: 10, blockHeight_lt: 15 },
      null,
      null,
      nullOptions
    );
    for (const block of blocks) {
      assert.ok(block.blockHeight >= 10 && block.blockHeight < 15);
    }
  });

  test('filters canonical blocks only', async () => {
    const blocks = await blocksService.getBlocks(
      { canonical: true },
      null,
      null,
      nullOptions
    );
    assert.ok(blocks.length > 0);
    // 24 canonical blocks in the dump — verify we get them all within default limit
    assert.strictEqual(
      blocks.length,
      24,
      'should return all 24 canonical blocks'
    );
  });

  test('filters non-canonical blocks', async () => {
    const blocks = await blocksService.getBlocks(
      { canonical: false },
      null,
      null,
      nullOptions
    );
    assert.ok(blocks.length > 0, 'should have orphaned/pending blocks');
  });

  test('filters inBestChain=true', async () => {
    const blocks = await blocksService.getBlocks(
      { inBestChain: true },
      null,
      null,
      nullOptions
    );
    assert.ok(blocks.length > 0);
    // Should include canonical blocks plus pending best chain
    // At minimum 24 canonical + 1 pending = 25 blocks
    assert.ok(
      blocks.length >= 24,
      'should include at least all canonical blocks'
    );
  });

  test('block data has correct shape', async () => {
    const blocks = await blocksService.getBlocks(
      { canonical: true, blockHeight_gte: 2, blockHeight_lt: 3 },
      1,
      null,
      nullOptions
    );
    assert.strictEqual(blocks.length, 1);
    const block = blocks[0];

    // blockHeight may be number or string depending on query method
    assert.strictEqual(Number(block.blockHeight), 2);
    assert.ok(block.stateHash.length > 0, 'stateHash should be non-empty');
    assert.ok(block.creator.startsWith('B62q'), 'creator should be a B62 key');
    assert.ok(block.dateTime, 'dateTime should be present');
    assert.ok(block.transactions, 'transactions should be present');

    // Verify dateTime is valid ISO
    const date = new Date(block.dateTime);
    assert.ok(!isNaN(date.getTime()), 'dateTime should be valid ISO date');
  });

  test('block coinbase is populated for canonical blocks', async () => {
    const blocks = await blocksService.getBlocks(
      { canonical: true, blockHeight_gte: 2, blockHeight_lt: 4 },
      null,
      null,
      nullOptions
    );
    // At least one block at height 2-3 should have a coinbase
    const withCoinbase = blocks.filter((b) => b.transactions.coinbase !== '0');
    assert.ok(
      withCoinbase.length > 0,
      'at least one block should have coinbase'
    );
  });

  test('returns empty for impossible height range', async () => {
    const blocks = await blocksService.getBlocks(
      { blockHeight_gte: 99999 },
      null,
      null,
      nullOptions
    );
    assert.strictEqual(blocks.length, 0);
  });

  test('filters by dateTime range', async () => {
    // Get a known block timestamp first
    const allBlocks = await blocksService.getBlocks(
      { canonical: true },
      1,
      'BLOCKHEIGHT_DESC' as any,
      nullOptions
    );
    const latestTime = new Date(allBlocks[0].dateTime);
    const oneHourBefore = new Date(latestTime.getTime() - 3600000);

    const blocks = await blocksService.getBlocks(
      {
        dateTime_gte: oneHourBefore.toISOString(),
        dateTime_lt: latestTime.toISOString(),
      },
      null,
      null,
      nullOptions
    );
    for (const block of blocks) {
      const blockTime = new Date(block.dateTime);
      assert.ok(blockTime >= oneHourBefore && blockTime < latestTime);
    }
  });
});

// ─── Network Service ─────────────────────────────────────────────────

describe('NetworkService (integration)', () => {
  let networkService: NetworkService;

  before(() => {
    networkService = new NetworkService(client);
  });

  test('returns max block heights for canonical and pending', async () => {
    const state = await networkService.getNetworkState(nullOptions);

    assert.ok(state.maxBlockHeight, 'maxBlockHeight should be present');
    assert.strictEqual(
      state.maxBlockHeight.canonicalMaxBlockHeight,
      25,
      'canonical max should be 25 (from dump)'
    );
    assert.strictEqual(
      state.maxBlockHeight.pendingMaxBlockHeight,
      26,
      'pending max should be 26 (inserted by test setup)'
    );
  });

  test('pending height > canonical height', async () => {
    const state = await networkService.getNetworkState(nullOptions);
    assert.ok(
      state.maxBlockHeight,
      'fixture seeds both canonical and pending rows'
    );
    assert.ok(
      state.maxBlockHeight.pendingMaxBlockHeight >
        state.maxBlockHeight.canonicalMaxBlockHeight
    );
  });
});

// ─── Hard-fork shape: an abandoned chain above the tip ──────────────

/**
 * After a hard fork the archive still holds the OLD chain's blocks above the new
 * chain's tip, marked `orphaned` (mainnet, Mesa upgrade 2026-09-03: old chain to
 * 548187, fork block 548147, new tip 548164). Every "walk back from the tip" CTE
 * used to anchor on the global MAX(height) — a dead block — so `inBestChain: true`
 * returned nothing above the fork block for as long as the old chain outranked the
 * new one. These tests plant that shape on top of the fixture: one orphaned block
 * one height ABOVE the synthetic pending tip.
 */
describe('Hard-fork shape (integration)', () => {
  const ORPHAN_ABOVE_TIP = '3NKorphan_above_the_pending_tip_hard_fork_shape';
  let blocksService: BlocksService;
  let networkService: NetworkService;
  let tipHeight: number;

  before(async () => {
    blocksService = new BlocksService(client);
    networkService = new NetworkService(client);
    const [tip] = await client.unsafe(
      `SELECT height FROM blocks WHERE chain_status = 'pending' ORDER BY height DESC LIMIT 1`
    );
    tipHeight = Number(tip.height);
    await client.unsafe(`
      INSERT INTO blocks (
        id, state_hash, parent_id, parent_hash, creator_id, block_winner_id,
        last_vrf_output,
        snarked_ledger_hash_id, staking_epoch_data_id, next_epoch_data_id,
        min_window_density, sub_window_densities, total_currency,
        ledger_hash, height, global_slot_since_hard_fork, global_slot_since_genesis,
        protocol_version_id, proposed_protocol_version_id,
        timestamp, chain_status
      )
      SELECT
        (SELECT max(id) + 1 FROM blocks),
        '${ORPHAN_ABOVE_TIP}',
        id,
        state_hash,
        creator_id,
        block_winner_id,
        last_vrf_output,
        snarked_ledger_hash_id,
        staking_epoch_data_id,
        next_epoch_data_id,
        min_window_density,
        sub_window_densities,
        total_currency,
        ledger_hash,
        height + 1,
        global_slot_since_hard_fork + 1,
        global_slot_since_genesis + 1,
        protocol_version_id,
        proposed_protocol_version_id,
        (timestamp::bigint + 60000)::text,
        'orphaned'
      FROM blocks
      WHERE chain_status = 'pending'
      ORDER BY height DESC
      LIMIT 1
    `);
  });

  after(async () => {
    await client.unsafe(
      `DELETE FROM blocks WHERE state_hash = '${ORPHAN_ABOVE_TIP}'`
    );
  });

  test('networkState ignores the abandoned block above the tip', async () => {
    const state = await networkService.getNetworkState(nullOptions);
    assert.ok(state.maxBlockHeight);
    assert.strictEqual(state.maxBlockHeight.pendingMaxBlockHeight, tipHeight);
  });

  test('inBestChain=true still reaches the pending tip', async () => {
    const blocks = await blocksService.getBlocks(
      { inBestChain: true, blockHeight_gte: tipHeight },
      null,
      null,
      nullOptions
    );
    assert.deepStrictEqual(
      blocks.map((b) => Number(b.blockHeight)),
      [tipHeight],
      'the pending tip must be in the best chain even with an orphan above it'
    );
    assert.notStrictEqual(blocks[0].stateHash, ORPHAN_ABOVE_TIP);
  });

  test('the best chain and networkState agree on the tip', async () => {
    const state = await networkService.getNetworkState(nullOptions);
    const blocks = await blocksService.getBlocks(
      { inBestChain: true },
      null,
      BlockSortByInput.BlockheightDesc,
      nullOptions
    );
    assert.ok(state.maxBlockHeight);
    assert.strictEqual(
      Number(blocks[0].blockHeight),
      state.maxBlockHeight.pendingMaxBlockHeight
    );
  });

  test('inBestChain=false reports the abandoned block', async () => {
    const blocks = await blocksService.getBlocks(
      { inBestChain: false, blockHeight_gte: tipHeight },
      null,
      null,
      nullOptions
    );
    assert.deepStrictEqual(
      blocks.map((b) => b.stateHash),
      [ORPHAN_ABOVE_TIP]
    );
  });
});

// ─── Events Service ──────────────────────────────────────────────────

describe('EventsService (integration)', () => {
  let eventsService: EventsService;

  before(() => {
    eventsService = new EventsService(client);
  });

  test('returns empty for address with no events', async () => {
    const events = await eventsService.getEvents(
      {
        address: 'B62qiy32p8kAKnny8ZFwoMhYpBppM1DWVCqAPBYNcXnsAHhnfAAuXgg',
      },
      nullOptions
    );
    assert.deepStrictEqual(events, []);
  });

  test('returns empty for nonexistent address', async () => {
    const events = await eventsService.getEvents(
      {
        address: 'B62qnonexistentAddressThatDoesNotExistInTheDatabase1234567',
      },
      nullOptions
    );
    assert.deepStrictEqual(events, []);
  });

  test('returns empty with block range filter', async () => {
    const events = await eventsService.getEvents(
      {
        address: 'B62qiy32p8kAKnny8ZFwoMhYpBppM1DWVCqAPBYNcXnsAHhnfAAuXgg',
        from: 1,
        to: 10,
      },
      nullOptions
    );
    assert.deepStrictEqual(events, []);
  });

  test('returns empty with canonical status filter', async () => {
    const events = await eventsService.getEvents(
      {
        address: 'B62qiy32p8kAKnny8ZFwoMhYpBppM1DWVCqAPBYNcXnsAHhnfAAuXgg',
        status: BlockStatusFilter.canonical,
      },
      nullOptions
    );
    assert.deepStrictEqual(events, []);
  });

  test('throws block range error when to < from', async () => {
    await assert.rejects(
      () =>
        eventsService.getEvents(
          { address: 'B62qtest', from: 100, to: 50 },
          nullOptions
        ),
      (err: any) => {
        assert.strictEqual(err.extensions?.code, 'BLOCK_RANGE_ERROR');
        return true;
      }
    );
  });
});

// ─── Actions Service ─────────────────────────────────────────────────

describe('ActionsService (integration)', () => {
  let actionsService: ActionsService;

  before(() => {
    actionsService = new ActionsService(client);
  });

  test('returns empty for address with no actions', async () => {
    const actions = await actionsService.getActions(
      {
        address: 'B62qiy32p8kAKnny8ZFwoMhYpBppM1DWVCqAPBYNcXnsAHhnfAAuXgg',
      },
      nullOptions
    );
    assert.deepStrictEqual(actions, []);
  });

  test('returns empty for nonexistent address', async () => {
    const actions = await actionsService.getActions(
      {
        address: 'B62qnonexistentAddressThatDoesNotExistInTheDatabase1234567',
      },
      nullOptions
    );
    assert.deepStrictEqual(actions, []);
  });

  test('throws block range error when to < from', async () => {
    await assert.rejects(
      () =>
        actionsService.getActions(
          { address: 'B62qtest', from: 100, to: 50 },
          nullOptions
        ),
      (err: any) => {
        assert.strictEqual(err.extensions?.code, 'BLOCK_RANGE_ERROR');
        return true;
      }
    );
  });

  test('throws action state error for nonexistent fromActionState', async () => {
    await assert.rejects(
      () =>
        actionsService.getActions(
          {
            address: 'B62qiy32p8kAKnny8ZFwoMhYpBppM1DWVCqAPBYNcXnsAHhnfAAuXgg',
            fromActionState: 'nonexistent_action_state_hash_value',
          },
          nullOptions
        ),
      (err: any) => {
        assert.strictEqual(err.extensions?.code, 'ACTION_STATE_NOT_FOUND');
        return true;
      }
    );
  });
});

// The full verification-key update tests live in
// `verification-key-updates.test.ts`. They need more cases than the single
// applied command in this dump (hash filter, token join, order, failed,
// orphaned and pending rows), so they run against their own database and their
// own fixture. The block below only checks that the dump's own key update is
// returned.

// ─── Base fixture zkApp coverage ─────────────────────────────────────

// The "SDK integration coverage" block at the end of archive_db.sql appends one
// applied zkApp command for this address, and the SDK integration suites read
// its data. These tests fail here if a regenerated dump loses or breaks the
// block, so the SDK suites do not quietly go back to skipping.
describe('Base fixture zkApp coverage (integration)', () => {
  const SDK_ADDRESS = 'B62qiaEMrWiYdK7LcJ2ScdMyG8LzUxi7yaw17XvBD34on7UKfhAkRML';
  const SDK_VK_HASH =
    '330109536550383627416201330124291596191867681867265169258470531313815097966';
  const SDK_COMMAND_HASH =
    '5JuSdkFixtureAppZkappCommandForSdkTestsHashPadding1';

  test('events: the applied command at the canonical tip is decoded', async () => {
    const events = await new EventsService(client).getEvents(
      { address: SDK_ADDRESS, status: BlockStatusFilter.canonical },
      nullOptions
    );
    assert.strictEqual(events.length, 1);
    assert.strictEqual(events[0].blockInfo.height, 25);
    assert.deepStrictEqual(
      events[0].eventData.map((e) => e.data),
      [['0', '1']]
    );
    assert.strictEqual(
      events[0].eventData[0].transactionInfo.status,
      'applied'
    );
  });

  test('actions: the applied command at the canonical tip is decoded', async () => {
    const actions = await new ActionsService(client).getActions(
      { address: SDK_ADDRESS, status: BlockStatusFilter.canonical },
      nullOptions
    );
    assert.strictEqual(actions.length, 1);
    assert.strictEqual(actions[0].blockInfo.height, 25);
    assert.deepStrictEqual(
      actions[0].actionData.map((a) => a.data),
      [['2', '3']]
    );
  });

  test('verificationKeyUpdates: the key set at height 25 is returned', async () => {
    const updates = await new VerificationKeyUpdatesService(
      client
    ).getVerificationKeyUpdates(
      { verificationKeyHash: SDK_VK_HASH, from: 1, to: 27 },
      nullOptions
    );
    assert.deepStrictEqual(
      updates.map((u) => [u.address, u.blockInfo.height]),
      [[SDK_ADDRESS, 25]]
    );
  });

  // `blocks` returns zkApp commands only with ENABLE_BLOCK_TRANSACTION_DETAILS
  // set, and the service reads that flag once, when its module loads. So this
  // test runs the query in a fresh process with the flag on.
  test('blocks: the canonical tip carries the command as applied', () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const blocksServicePath = path.resolve(
      here,
      '../../src/services/blocks-service/blocks-service.js'
    );
    const tracerPath = path.resolve(here, '../../src/tracing/tracer.js');
    const script = `
      const postgres = (await import('postgres')).default;
      const { BlocksService } = await import(${JSON.stringify(
        blocksServicePath
      )});
      const { TracingState } = await import(${JSON.stringify(tracerPath)});
      const client = postgres(${JSON.stringify(connectionString)}, { max: 1 });
      try {
        const blocks = await new BlocksService(client).getBlocks(
          { canonical: true, blockHeight_gte: 25, blockHeight_lt: 26 },
          null,
          null,
          { tracingState: new TracingState(undefined) }
        );
        console.log(JSON.stringify(blocks.map((b) => ({
          height: b.blockHeight,
          zkappCommands: b.transactions.zkappCommands,
        }))));
      } finally {
        await client.end();
      }
    `;
    const out = execFileSync(
      process.execPath,
      ['--input-type=module', '-e', script],
      {
        env: { ...process.env, ENABLE_BLOCK_TRANSACTION_DETAILS: 'true' },
        encoding: 'utf-8',
      }
    );
    const blocks = JSON.parse(out.trim());
    assert.strictEqual(blocks.length, 1);
    assert.strictEqual(Number(blocks[0].height), 25);
    const command = blocks[0].zkappCommands.find(
      (c: { hash: string }) => c.hash === SDK_COMMAND_HASH
    );
    assert.ok(command, 'the fixture command should be in the height 25 block');
    assert.strictEqual(command.status, 'applied');
    assert.strictEqual(command.failureReason, null);
  });

  // The archive stores the failures of each account update of a failed command
  // in its own row. A row is shared by every command with the same failures, so
  // the ids mean nothing to a client: `failureReason` gives the cause instead.
  test('blocks: a failed command reports the cause of its failure', async () => {
    const FAILED_HASH = '5JuFailedZkappCommandForFailureReasonTestPadding1';
    const [command] = await client`
      WITH failures AS (
        INSERT INTO zkapp_account_update_failures (index, failures)
        -- inserted last update first, so the ids run against the update order
        VALUES (3, ARRAY['Overflow']), (2, ARRAY['Update_not_permitted_access']), (1, ARRAY['Cancelled'])
        RETURNING id
      ),
      inserted_command AS (
        INSERT INTO zkapp_commands (zkapp_fee_payer_body_id, zkapp_account_updates_ids, memo, hash)
        SELECT zkapp_fee_payer_body_id, zkapp_account_updates_ids, memo, ${FAILED_HASH}
        FROM zkapp_commands
        WHERE hash = ${SDK_COMMAND_HASH}
        RETURNING id
      )
      INSERT INTO blocks_zkapp_commands (block_id, zkapp_command_id, sequence_no, status, failure_reasons_ids)
      SELECT b.id, c.id, 1000, 'failed', (SELECT array_agg(id) FROM failures)
      FROM inserted_command c
      CROSS JOIN blocks b
      WHERE b.height = 25 AND b.chain_status = 'canonical'
      RETURNING zkapp_command_id, failure_reasons_ids
    `;
    try {
      const here = path.dirname(fileURLToPath(import.meta.url));
      const script = `
        const postgres = (await import('postgres')).default;
        const { BlocksService } = await import(${JSON.stringify(
          path.resolve(
            here,
            '../../src/services/blocks-service/blocks-service.js'
          )
        )});
        const { TracingState } = await import(${JSON.stringify(
          path.resolve(here, '../../src/tracing/tracer.js')
        )});
        const client = postgres(${JSON.stringify(
          connectionString
        )}, { max: 1 });
        try {
          const blocks = await new BlocksService(client).getBlocks(
            { canonical: true, blockHeight_gte: 25, blockHeight_lt: 26 },
            null,
            null,
            { tracingState: new TracingState(undefined) }
          );
          console.log(JSON.stringify(blocks[0].transactions.zkappCommands));
        } finally {
          await client.end();
        }
      `;
      const out = execFileSync(
        process.execPath,
        ['--input-type=module', '-e', script],
        {
          env: { ...process.env, ENABLE_BLOCK_TRANSACTION_DETAILS: 'true' },
          encoding: 'utf-8',
        }
      );
      const failed = JSON.parse(out.trim()).find(
        (c: { hash: string }) => c.hash === FAILED_HASH
      );
      assert.ok(failed, 'the failed command should be in the height 25 block');
      assert.strictEqual(failed.status, 'failed');
      assert.strictEqual(failed.failureReason, 'Update_not_permitted_access');
    } finally {
      await client`DELETE FROM blocks_zkapp_commands WHERE zkapp_command_id = ${command.zkapp_command_id}`;
      await client`DELETE FROM zkapp_commands WHERE id = ${command.zkapp_command_id}`;
      await client`DELETE FROM zkapp_account_update_failures WHERE id = ANY(${command.failure_reasons_ids})`;
    }
  });
});

// ─── Zkapp Commands Service ──────────────────────────────────────────

describe('ZkappCommandsService (integration)', () => {
  let zkappCommandsService: ZkappCommandsService;

  before(() => {
    zkappCommandsService = new ZkappCommandsService(client);
  });

  test('returns successful zkApp commands with account updates', async () => {
    const commands = await zkappCommandsService.getZkappCommands(
      {
        blockStatus: BlockStatusFilter.canonical,
        from: 25,
        to: 26,
      },
      nullOptions
    );

    // Assert on the command this suite seeds, not on the row count: the base
    // fixture also carries an applied command in the canonical tip block, so a
    // count assertion here breaks whenever the fixture gains another one.
    const seeded = commands.find(
      (command) => command.hash === 'integration-test-zkapp-command-hash'
    );
    assert.ok(
      seeded,
      `seeded command not returned; got ${commands
        .map((c) => c.hash)
        .join(', ')}`
    );
    assert.strictEqual(seeded.blockInfo.height, 25);
    assert.strictEqual(seeded.blockInfo.chainStatus, 'canonical');
    assert.strictEqual(seeded.accountUpdates.length, 1);
    assert.ok(seeded.accountUpdates[0].publicKey.length > 0);
    assert.deepStrictEqual(seeded.accountUpdates[0].events, []);
  });
});

// ─── SQL Schema Validation ───────────────────────────────────────────

describe('Schema validation (integration)', () => {
  test('all required tables exist', async () => {
    const tables = await client`
      SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public'
    `;
    const tableNames = tables.map((t: any) => t.tablename);

    const required = [
      'blocks',
      'account_identifiers',
      'accounts_accessed',
      'blocks_zkapp_commands',
      'zkapp_commands',
      'zkapp_fee_payer_body',
      'zkapp_account_update',
      'zkapp_account_update_body',
      'zkapp_events',
      'zkapp_field_array',
      'zkapp_field',
      'zkapp_updates',
      'zkapp_accounts',
      'zkapp_action_states',
    ];
    for (const table of required) {
      assert.ok(tableNames.includes(table), `table ${table} should exist`);
    }
  });
});
