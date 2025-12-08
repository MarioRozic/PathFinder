#!/usr/bin/env node

import { PathFinder } from './PathFinder';
import { MapValidationError } from './map/MapValidator';
import { exampleMaps } from './examples';

const chalk = require('chalk');
const ora = require('ora');

// Animation utilities
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clearScreen() {
  process.stdout.write('\x1B[2J\x1B[0f');
}

async function typeWriter(text: string, delay: number = 30): Promise<void> {
  for (const char of text) {
    process.stdout.write(char);
    await sleep(delay);
  }
}

async function animateBanner() {
  const banner = [
    '╔══════════════════════════════════════════════════════════╗',
    '║         Path Follower - Letter Collection Game           ║',
    '╚══════════════════════════════════════════════════════════╝',
  ];

  console.log('\n');
  for (const line of banner) {
    await typeWriter(chalk.cyan.bold(line), 10);
    console.log();
  }
  console.log();
}

function printMenu() {
  console.log(chalk.yellow.bold('Available example maps:'));
  const validMaps = [
    'Basic example',
    'Go straight through intersections',
    'Letters may be found on turns',
    'Do not collect a letter from the same location twice',
    'Keep direction, even in a compact space',
    'Ignore stuff after end of path',
  ];

  validMaps.forEach((name, index) => {
    console.log(chalk.green(`  ${index + 1}. ${name}`));
  });

  console.log(chalk.yellow.bold('\nInvalid maps (should show errors):'));
  const invalidMaps = [
    'Missing start character',
    'Missing end character',
    'Multiple starts',
    'Fork in path',
    'Broken path',
    'Multiple starting paths',
    'Fake turn',
  ];

  invalidMaps.forEach((name, index) => {
    console.log(chalk.red(`  ${index + 7}. ${name}`));
  });

  console.log(chalk.gray('\n  0. Exit\n'));
}

async function printMapAnimated(map: string[][]) {
  console.log(chalk.blue.bold('\n📋 Map:'));
  console.log(chalk.gray('─'.repeat(60)));

  for (const row of map) {
    let line = '';
    for (const char of row) {
      if (char === '@') {
        line += chalk.green.bold(char);
      } else if (char === 'x') {
        line += chalk.red.bold(char);
      } else if (/[A-Z]/.test(char)) {
        line += chalk.yellow.bold(char);
      } else if (char === '+' || char === '|' || char === '-') {
        line += chalk.cyan(char);
      } else {
        line += char;
      }
    }
    await typeWriter(line, 5);
    console.log();
  }

  console.log(chalk.gray('─'.repeat(60)));
}

async function printResultAnimated(result: { letters: string; path: string }) {
  console.log();

  // Animate success checkmark
  const spinner = ora({
    text: 'Processing path...',
    spinner: 'dots',
    color: 'cyan',
  }).start();

  await sleep(800);
  spinner.succeed(chalk.green.bold('Path processed successfully!'));

  await sleep(300);

  // Animate letters collection
  console.log(chalk.yellow.bold('\n📝 Collected Letters:'));
  process.stdout.write(chalk.yellow('  '));
  for (const letter of result.letters) {
    process.stdout.write(chalk.yellow.bold(letter) + ' ');
    await sleep(150);
  }
  console.log('\n');

  await sleep(300);

  // Animate path display
  console.log(chalk.blue.bold('🛤️  Path Traveled:'));
  process.stdout.write(chalk.cyan('  '));
  for (let i = 0; i < result.path.length; i++) {
    const char = result.path[i];
    if (char === '@') {
      process.stdout.write(chalk.green.bold(char));
    } else if (char === 'x') {
      process.stdout.write(chalk.red.bold(char));
    } else if (/[A-Z]/.test(char)) {
      process.stdout.write(chalk.yellow.bold(char));
    } else {
      process.stdout.write(chalk.cyan(char));
    }
    await sleep(20);
  }
  console.log('\n');
}

async function printErrorAnimated(error: Error) {
  console.log();

  const spinner = ora({
    text: 'Validating map...',
    spinner: 'dots',
    color: 'yellow',
  }).start();

  await sleep(600);
  spinner.fail(chalk.red.bold('Validation failed!'));

  await sleep(200);
  console.log(chalk.red.bold('\n❌ Error:'));
  await typeWriter(chalk.red(`  ${error.message}`), 30);
  console.log('\n');
}

async function printGoodbye() {
  console.log();
  const messages = ['Thank you for using Path Follower!', 'Happy coding! 👋'];

  for (const msg of messages) {
    await typeWriter(chalk.cyan(msg), 50);
    console.log();
    await sleep(300);
  }
  console.log();
}

function main() {
  // Clear screen and show animated banner
  clearScreen();

  (async () => {
    await animateBanner();

    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    async function prompt() {
      printMenu();
      rl.question(
        chalk.cyan.bold('Select an option (0-13): '),
        async (answer: string) => {
          const choice = parseInt(answer, 10);

          if (choice === 0) {
            await printGoodbye();
            rl.close();
            return;
          }

          if (choice >= 1 && choice <= 13) {
            const map = exampleMaps[choice - 1];
            if (map) {
              await printMapAnimated(map);

              // Show processing animation
              const processingSpinner = ora({
                text: 'Following path and collecting letters...',
                spinner: 'bouncingBar',
                color: 'cyan',
              }).start();

              try {
                await sleep(500); // Small delay for visual effect
                const result = PathFinder.processMap(map);
                processingSpinner.stop();
                await printResultAnimated(result);
              } catch (error) {
                processingSpinner.stop();
                if (
                  error instanceof MapValidationError ||
                  error instanceof Error
                ) {
                  await printErrorAnimated(error);
                } else {
                  await printErrorAnimated(new Error('Unknown error occurred'));
                }
              }
            }
          } else {
            console.log(chalk.red('\n❌ Invalid choice. Please try again.\n'));
            await sleep(500);
          }

          await sleep(800);
          console.log(chalk.gray('─'.repeat(60)));
          await sleep(500);
          prompt();
        }
      );
    }

    prompt();
  })();
}

if (require.main === module) {
  main();
}
